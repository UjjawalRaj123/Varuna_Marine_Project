import { Client } from 'pg';

const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:password@localhost:5432/fuel_eu';

export const dbClient = new Client({
  connectionString,
});

export async function connectDB(): Promise<void> {
  try {
    await dbClient.connect();
    console.log('Connected to PostgreSQL database');
  } catch (error) {
    console.error('Failed to connect to database:', error);
    throw error;
  }
}

export async function disconnectDB(): Promise<void> {
  await dbClient.end();
}

export async function runMigrations(): Promise<void> {
  const createTablesSQL = `
    CREATE TABLE IF NOT EXISTS routes (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      route_id VARCHAR(50) NOT NULL UNIQUE,
      vessel_type VARCHAR(50) NOT NULL,
      fuel_type VARCHAR(50) NOT NULL,
      year INTEGER NOT NULL,
      ghg_intensity DECIMAL(10, 4) NOT NULL,
      fuel_consumption DECIMAL(10, 2) NOT NULL,
      distance DECIMAL(10, 2) NOT NULL,
      total_emissions DECIMAL(10, 2) NOT NULL,
      is_baseline BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS ship_compliance (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      ship_id VARCHAR(50) NOT NULL,
      year INTEGER NOT NULL,
      target_intensity DECIMAL(10, 4) NOT NULL,
      actual_intensity DECIMAL(10, 4) NOT NULL,
      cb_gco2eq DECIMAL(15, 2) NOT NULL,
      energy_in_scope DECIMAL(15, 2) NOT NULL,
      created_at TIMESTAMP DEFAULT NOW(),
      UNIQUE(ship_id, year)
    );

    CREATE TABLE IF NOT EXISTS bank_entries (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      ship_id VARCHAR(50) NOT NULL,
      year INTEGER NOT NULL,
      amount_gco2eq DECIMAL(15, 2) NOT NULL,
      source_year INTEGER NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS pools (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      year INTEGER NOT NULL,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS pool_members (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      pool_id UUID NOT NULL REFERENCES pools(id),
      ship_id VARCHAR(50) NOT NULL,
      cb_before DECIMAL(15, 2) NOT NULL,
      cb_after DECIMAL(15, 2) NOT NULL,
      updated_at TIMESTAMP DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_routes_baseline ON routes(is_baseline);
    CREATE INDEX IF NOT EXISTS idx_routes_year ON routes(year);
    CREATE INDEX IF NOT EXISTS idx_compliance_ship_year ON ship_compliance(ship_id, year);
    CREATE INDEX IF NOT EXISTS idx_bank_entries_ship_year ON bank_entries(ship_id, year);
  `;

  try {
    await dbClient.query(createTablesSQL);
    console.log('Migrations completed successfully');
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  }
}

export async function seedDatabase(): Promise<void> {
  const seedSQL = `
    DELETE FROM routes;
    
    INSERT INTO routes (route_id, vessel_type, fuel_type, year, ghg_intensity, fuel_consumption, distance, total_emissions, is_baseline)
    VALUES
      ('R001', 'Container', 'HFO', 2024, 91.0, 5000, 12000, 4500, true),
      ('R002', 'BulkCarrier', 'LNG', 2024, 88.0, 4800, 11500, 4200, false),
      ('R003', 'Tanker', 'MGO', 2024, 93.5, 5100, 12500, 4700, false),
      ('R004', 'RoRo', 'HFO', 2025, 89.2, 4900, 11800, 4300, false),
      ('R005', 'Container', 'LNG', 2025, 90.5, 4950, 11900, 4400, false);
  `;

  try {
    await dbClient.query(seedSQL);
    console.log('Database seeded successfully');
  } catch (error) {
    console.error('Seeding failed:', error);
    throw error;
  }
}
