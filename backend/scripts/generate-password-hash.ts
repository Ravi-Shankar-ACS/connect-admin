import bcrypt from 'bcrypt';

async function generateHash(password: string = 'Test@123'): Promise<void> {
  try {
    const saltRounds = 10;
    const hash = await bcrypt.hash(password, saltRounds);
    console.log('🔐 Password Hash Generator');
    console.log('='.repeat(40));
    console.log(`Password: ${password}`);
    console.log(`Hash: ${hash}`);
    console.log('='.repeat(40));
    console.log('\n💡 Copy this hash to your SQL file or database.');
  } catch (error) {
    console.error('❌ Error generating hash:', error);
  }
}

// Get password from command line argument or use default
const password = process.argv[2] || 'Test@123';
generateHash(password);