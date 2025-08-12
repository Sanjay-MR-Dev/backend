const pool = require('./db');


async function createPartitionTable()
{
    const client = await pool.connect();

    try{
        await client.query('BEGIN');

        await client.query(`DROP TABLE IF EXISTS tbl_students CASCADE;`);


        await client.query(`
            CREATE TABLE IF NOT EXISTS tbl_students(
            id INT GENERATED ALWAYS AS IDENTITY,
            first_name VARCHAR(100),
            last_name VARCHAR(100),
            email VARCHAR(100),
            imagepath VARCHAR(255),
            PRIMARY KEY(id))
            PARTITION BY Range(id)`);

            for(let i=1;i<=200;i+=10)
            {
                const from_id = i;
                const to_id = i+10;
                const partition_name = `tbl_students_${from_id}_${to_id - 1}`;

                const query = `CREATE TABLE IF NOT EXISTS ${partition_name} 
                                PARTITION OF tbl_students FOR VALUES FROM (${from_id}) To (${to_id}); `;
                
                await client.query(query);
            }
            await client.query('COMMIT');
            console.log("Partition created successfully");
    }
    catch(err){
        await client.query('ROLLBACK');
        console.log("Error:",err);
    }finally
    {
        client.release();
    }
}

module.exports = createPartitionTable;