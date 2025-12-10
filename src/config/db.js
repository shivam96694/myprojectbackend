import mysql from 'mysql2/promise'
import dotenv, { config } from 'dotenv'

dotenv.config();
const pool=mysql.createPool({
    host:process.env.db_host ||'localhost',
    user:process.env.db_user ||'root',
    password:process.env.db_pass ||'',
    database:process.env.db_name ||'myproject',
    waitForConnections:true,
    connectionLimit:10

})

export default pool;