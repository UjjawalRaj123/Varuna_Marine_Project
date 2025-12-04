import { createApp } from './app';

const PORT = process.env.PORT || 3001;

async function main() {
  try {
    // Create and start server (no database connection needed for in-memory)
    const app = createApp();
    
    app.listen(PORT, () => {
      console.log(`✓ Backend server running on port ${PORT}`);
      console.log(`  Routes: GET /routes, POST /routes/:id/baseline, GET /routes/comparison`);
      console.log(`  Compliance: GET /compliance/cb, GET /compliance/adjusted-cb`);
      console.log(`  Banking: GET /banking/records, POST /banking/bank, POST /banking/apply`);
      console.log(`  Pooling: POST /pools`);
      console.log(`\n  Frontend: http://localhost:3000`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

main();
