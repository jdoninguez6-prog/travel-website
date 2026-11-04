import { MongoClient } from 'mongodb'
import { readFileSync } from 'node:fs'

const uri = 'mongodb://127.0.0.1:27017'
const databaseName = 'travel_website'
const collectionName = 'destinations'

const destinations = JSON.parse(
  readFileSync(new URL('../data/destinations.json', import.meta.url), 'utf8')
)

const client = new MongoClient(uri)

try {
  await client.connect()

  const collection = client
    .db(databaseName)
    .collection(collectionName)

  let inserted = 0
  let skipped = 0

  for (const destination of destinations) {
    const existing = await collection.findOne({
      name: destination.name,
    })

    if (existing) {
      skipped++
      continue
    }

    await collection.insertOne(destination)
    inserted++
  }

  console.log(`Exported destinations: ${destinations.length}`)
  console.log(`Inserted: ${inserted}`)
  console.log(`Skipped (already existed): ${skipped}`)
  console.log(`Total documents in collection: ${await collection.countDocuments()}`)
} catch (error) {
  console.error('Import failed:', error.message)
  process.exitCode = 1
} finally {
  await client.close()
}
