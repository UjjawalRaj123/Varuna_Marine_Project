import { dbClient } from '../../../infrastructure/db/connection';
import { Route, ComplianceBalance, BankEntry, Pool, PoolMember, ComparisonResult } from '../../../core/domain/entities';
import { IRouteRepository, IComplianceRepository, IBankRepository, IPoolRepository } from '../../../core/ports/repositories';
import { v4 as uuidv4 } from 'uuid';

export class PostgresRouteRepository implements IRouteRepository {
  async getAllRoutes(): Promise<Route[]> {
    const result = await dbClient.query('SELECT * FROM routes ORDER BY created_at DESC');
    return result.rows.map(row => this.mapRowToRoute(row));
  }

  async getRouteById(id: string): Promise<Route | null> {
    const result = await dbClient.query('SELECT * FROM routes WHERE id = $1', [id]);
    if (result.rows.length === 0) return null;
    return this.mapRowToRoute(result.rows[0]);
  }

  async setBaseline(routeId: string, isBaseline: boolean): Promise<Route> {
    // Clear existing baselines for the same year
    const routeResult = await dbClient.query('SELECT year FROM routes WHERE route_id = $1', [routeId]);
    if (routeResult.rows.length === 0) {
      throw new Error(`Route ${routeId} not found`);
    }

    const year = routeResult.rows[0].year;
    await dbClient.query('UPDATE routes SET is_baseline = false WHERE year = $1', [year]);

    // Set this one as baseline
    const updateResult = await dbClient.query(
      'UPDATE routes SET is_baseline = $1, updated_at = NOW() WHERE route_id = $2 RETURNING *',
      [isBaseline, routeId]
    );

    return this.mapRowToRoute(updateResult.rows[0]);
  }

  async createRoute(route: Omit<Route, 'id' | 'createdAt' | 'updatedAt'>): Promise<Route> {
    const id = uuidv4();
    const result = await dbClient.query(
      `INSERT INTO routes (id, route_id, vessel_type, fuel_type, year, ghg_intensity, fuel_consumption, distance, total_emissions, is_baseline)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [id, route.routeId, route.vesselType, route.fuelType, route.year, route.ghgIntensity, route.fuelConsumption, route.distance, route.totalEmissions, route.isBaseline]
    );

    return this.mapRowToRoute(result.rows[0]);
  }

  private mapRowToRoute(row: any): Route {
    return {
      id: row.id,
      routeId: row.route_id,
      vesselType: row.vessel_type,
      fuelType: row.fuel_type,
      year: row.year,
      ghgIntensity: parseFloat(row.ghg_intensity),
      fuelConsumption: parseFloat(row.fuel_consumption),
      distance: parseFloat(row.distance),
      totalEmissions: parseFloat(row.total_emissions),
      isBaseline: row.is_baseline,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}

export class PostgresComplianceRepository implements IComplianceRepository {
  async getComplianceBalance(shipId: string, year: number): Promise<ComplianceBalance | null> {
    const result = await dbClient.query(
      'SELECT * FROM ship_compliance WHERE ship_id = $1 AND year = $2',
      [shipId, year]
    );
    if (result.rows.length === 0) return null;
    return this.mapRowToComplianceBalance(result.rows[0]);
  }

  async createComplianceBalance(balance: Omit<ComplianceBalance, 'createdAt'>): Promise<ComplianceBalance> {
    const id = uuidv4();
    const result = await dbClient.query(
      `INSERT INTO ship_compliance (id, ship_id, year, target_intensity, actual_intensity, cb_gco2eq, energy_in_scope)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [id, balance.shipId, balance.year, balance.targetIntensity, balance.actualIntensity, balance.cbGco2eq, balance.energyInScope]
    );

    return this.mapRowToComplianceBalance(result.rows[0]);
  }

  async getAdjustedCB(shipId: string, year: number): Promise<number> {
    // Get base CB
    const cbResult = await dbClient.query(
      'SELECT cb_gco2eq FROM ship_compliance WHERE ship_id = $1 AND year = $2',
      [shipId, year]
    );

    if (cbResult.rows.length === 0) {
      return 0;
    }

    let cb = parseFloat(cbResult.rows[0].cb_gco2eq);

    // Add banked amounts
    const bankedResult = await dbClient.query(
      'SELECT SUM(amount_gco2eq) as total FROM bank_entries WHERE ship_id = $1 AND year = $2',
      [shipId, year]
    );

    if (bankedResult.rows[0].total) {
      cb += parseFloat(bankedResult.rows[0].total);
    }

    return cb;
  }

  private mapRowToComplianceBalance(row: any): ComplianceBalance {
    return {
      shipId: row.ship_id,
      year: row.year,
      targetIntensity: parseFloat(row.target_intensity),
      actualIntensity: parseFloat(row.actual_intensity),
      cbGco2eq: parseFloat(row.cb_gco2eq),
      energyInScope: parseFloat(row.energy_in_scope),
      createdAt: row.created_at,
    };
  }
}

export class PostgresBankRepository implements IBankRepository {
  async getBankRecords(shipId: string, year: number): Promise<BankEntry[]> {
    const result = await dbClient.query(
      'SELECT * FROM bank_entries WHERE ship_id = $1 AND year = $2 ORDER BY created_at DESC',
      [shipId, year]
    );
    return result.rows.map(row => this.mapRowToBankEntry(row));
  }

  async getAvailableBanked(shipId: string, year: number): Promise<number> {
    const result = await dbClient.query(
      'SELECT COALESCE(SUM(amount_gco2eq), 0) as total FROM bank_entries WHERE ship_id = $1 AND year = $2',
      [shipId, year]
    );
    return parseFloat(result.rows[0].total);
  }

  async bankSurplus(shipId: string, year: number, amount: number, sourceYear: number): Promise<BankEntry> {
    const id = uuidv4();
    const result = await dbClient.query(
      `INSERT INTO bank_entries (id, ship_id, year, amount_gco2eq, source_year)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [id, shipId, year, amount, sourceYear]
    );

    return this.mapRowToBankEntry(result.rows[0]);
  }

  async applyBanked(shipId: string, year: number, amount: number): Promise<{ applied: number; remaining: number }> {
    const available = await this.getAvailableBanked(shipId, year);
    const applied = Math.min(available, amount);

    // Delete banked entries up to applied amount
    let toDelete = applied;
    const entries = await this.getBankRecords(shipId, year);
    
    for (const entry of entries) {
      if (toDelete <= 0) break;
      const deleteAmount = Math.min(entry.amountGco2eq, toDelete);
      
      if (deleteAmount >= entry.amountGco2eq) {
        await dbClient.query('DELETE FROM bank_entries WHERE id = $1', [entry.id]);
      } else {
        await dbClient.query(
          'UPDATE bank_entries SET amount_gco2eq = amount_gco2eq - $1 WHERE id = $2',
          [deleteAmount, entry.id]
        );
      }
      toDelete -= deleteAmount;
    }

    return { applied, remaining: available - applied };
  }

  private mapRowToBankEntry(row: any): BankEntry {
    return {
      id: row.id,
      shipId: row.ship_id,
      year: row.year,
      amountGco2eq: parseFloat(row.amount_gco2eq),
      sourceYear: row.source_year,
      createdAt: row.created_at,
    };
  }
}

export class PostgresPoolRepository implements IPoolRepository {
  async createPool(pool: Omit<Pool, 'id' | 'createdAt' | 'updatedAt'>): Promise<Pool> {
    const id = uuidv4();
    const result = await dbClient.query(
      'INSERT INTO pools (id, year) VALUES ($1, $2) RETURNING *',
      [id, pool.year]
    );

    const row = result.rows[0];
    return {
      id: row.id,
      year: row.year,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  async getPoolMembers(poolId: string): Promise<PoolMember[]> {
    const result = await dbClient.query(
      'SELECT * FROM pool_members WHERE pool_id = $1 ORDER BY updated_at DESC',
      [poolId]
    );
    return result.rows.map(row => this.mapRowToPoolMember(row));
  }

  async createPoolMembers(members: Omit<PoolMember, 'id' | 'updatedAt'>[]): Promise<PoolMember[]> {
    const created: PoolMember[] = [];

    for (const member of members) {
      const id = uuidv4();
      const result = await dbClient.query(
        `INSERT INTO pool_members (id, pool_id, ship_id, cb_before, cb_after)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [id, member.poolId, member.shipId, member.cbBefore, member.cbAfter]
      );
      created.push(this.mapRowToPoolMember(result.rows[0]));
    }

    return created;
  }

  private mapRowToPoolMember(row: any): PoolMember {
    return {
      id: row.id,
      poolId: row.pool_id,
      shipId: row.ship_id,
      cbBefore: parseFloat(row.cb_before),
      cbAfter: parseFloat(row.cb_after),
      updatedAt: row.updated_at,
    };
  }
}
