const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '.env') });
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });
const app = require('./src/app');
const connectDB = require('./src/config/db');

connectDB();
app.listen(3000, ()=>{
    console.log('server running on port 3000');
})