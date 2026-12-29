const express = require('express')
const cors = require('cors')
require('dotenv').config()
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb')

const app = express()
const port = process.env.PORT

//middlewares
app.use(cors())
app.use(express.json())

app.get('/', (req, res) => {
  res.send('Hello from the server side....')
})

app.get('/health', (req, res) => {
  res.status(200).send({ status: 'ok', service: 'get-it-done-server' })
})

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@clustermuntasir.bwzlexy.mongodb.net/?retryWrites=true&w=majority&appName=clusterMuntasir`

// Create a MongoClient with a MongoClientOptions object
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true
  }
})

// all collections
const DB = client.db('GET_IT_DONE')
const serviceCollection = DB.collection('services')
const userCollection = DB.collection('users')
const messageCollection = DB.collection('messages')
const subscriberCollection = DB.collection('subscribers')
const bookingCollection = DB.collection('bookings')

async function run () {
  try {
    // await client.connect()
    // await client.db('admin').command({ ping: 1 })
    console.log('Pinged your deployment. Successfully connected to MongoDB!')

    // add services
    app.post('/services', async (req, res) => {
      const service = req.body
      service.comment = []
      service.postedDate = new Date()
      try {
        const result = await serviceCollection.insertOne(service)
        res.status(200).send(result)
      } catch (err) {
        res.status(500).send(err)
      }
    })

    // get a service
    app.get('/services/:id', async (req, res) => {
      const id = req.params.id
      if (!ObjectId.isValid(id)) {
        return res.status(400).send({ message: 'Invalid service id' })
      }
      try {
        const service = await serviceCollection.findOne({
          _id: new ObjectId(id)
        })
        if (!service) {
          return res.status(404).send({ message: 'Service not found' })
        }
        res.status(200).send(service)
      } catch (err) {
        res.status(500).send({ message: 'Server Error' })
      }
    })

    // get all services of an user
    app.get('/user/services', async (req, res) => {
      const email = req.query.email
      try {
        const result = await serviceCollection
          .find({ providerEmail: email })
          .toArray()
        res.status(200).send(result)
      } catch (err) {
        res.status(500).send(err)
      }
    })

    
        //get all services or by page
        app.get('/services', async (req, res) => {
          const limit = parseInt(req.query.limit)
          const page = parseInt(req.query.page) || 1
          const search = req.query.search || ''
          const sort = req.query.sort || 'newest'
          const area = req.query.area || ''
          const maxPrice = parseFloat(req.query.maxPrice)
          const filter = {}
          if (area) {
            filter.area = { $regex: `^${area.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' }
          }
          if (!Number.isNaN(maxPrice) && maxPrice >= 0) {
            filter.price = { $lte: maxPrice }
          }
          if (search) {
            const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
            const searchRegex = { $regex: escapedSearch, $options: 'i' }
            filter.$or = [
              { title: searchRegex },
              { description: searchRegex },
              { area: searchRegex }
            ]
          }
          const sortOptions = {
            newest: { postedDate: -1 },
            'price-low': { price: 1 },
            'price-high': { price: -1 }
          }
          const sortBy = sortOptions[sort] || sortOptions.newest
          const totalCount = await serviceCollection.countDocuments(filter)
          try {
            if (limit > 0) {
              const skip = (page - 1) * limit
              const totalPages = Math.ceil(totalCount / limit)
              const result = await serviceCollection
                .find(filter)
                .sort(sortBy)
                .skip(skip)
                .limit(limit)
                .toArray()
              res.status(200).send({ result, totalCount, totalPages })
            } else {
              const result = await serviceCollection
                .find(filter)
                .sort(sortBy)
                .toArray()
              res.status(200).send({ services: result, totalCount })
            }
          } catch (error) {
            res.status(500).send({ message: 'Server Error' })
          }
        })
    
    // delete a service
    app.delete('/services', async (req, res) => {
      console.log('Deletion request received')
      const { id, email } = req.query
      const requestService = await serviceCollection.findOne({
        _id: new ObjectId(id)
      })
      try {
        if (!requestService || requestService.providerEmail !== email) {
          res.status(400)
        } else {
          const result = await serviceCollection.deleteOne({
            _id: new ObjectId(id)
          })
          res.status(200).send(result)
        }
      } catch (err) {
        res.status(500).send(err)
      }
    })

    // update a service
    app.patch('/services', async (req, res) => {
      const { email, id } = req.query
      const requestService = await serviceCollection.findOne({
        _id: new ObjectId(id)
      })
      try {
        if (!requestService || requestService.providerEmail !== email) {
          res.status(400)
        } else {
          const result = await serviceCollection.updateOne(
            { _id: new ObjectId(id) },
            { $set: req.body }
          )
          res.status(200).send(result)
        }
      } catch (err) {
        res.status(500).send(err)
      }
    })


    // post a booking
    app.post('/bookings', async (req, res) => {
      const booking = req.body
      if (!booking.status) booking.status = 'pending'
      try {
        const result = await bookingCollection.insertOne(booking)
        res.status(200).send(result)
      } catch (err) {
        res.status(500).send(err)
      }
    })

    // update a booking status
    app.patch('/bookings/:id', async (req, res) => {
      const id = req.params.id
      const { status } = req.body
      const allowedStatuses = ['pending', 'accepted', 'in-progress', 'completed', 'cancelled']
      try {
        if (!allowedStatuses.includes(status)) {
          return res.status(400).send({ message: 'Invalid booking status' })
        }
        const result = await bookingCollection.updateOne(
          { _id: new ObjectId(id) },
          { $set: { status } }
        )
        if (result.matchedCount === 0) {
          return res.status(404).send({ message: 'Booking not found' })
        }
        res.status(200).send(result)
      } catch (err) {
        res.status(500).send(err)
      }
    })

    // get bookings by email
    app.get('/bookings/:email', async (req, res) => {
      const email = req.params.email
      const { status } = req.query
      const allowedStatuses = ['pending', 'accepted', 'in-progress', 'completed', 'cancelled']
      if (status && !allowedStatuses.includes(status)) {
        return res.status(400).send({ message: 'Invalid booking status' })
      }
      const filter = { userEmail: email }
      if (status) filter.status = status
      try {
        const bookings = await bookingCollection.find(filter).toArray()
        res.status(200).send(bookings)
      } catch (err) {
        res.status(500).send({ message: 'Server Error' })
      }
    })

    // get bookings of the provider
    app.get('/bookings/provider/:email', async (req, res) => {
      const email = req.params.email
      const bookings = await bookingCollection.find({ providerEmail: email }).toArray()
      res.status(200).send(bookings)
    })

    // delete a booking
    app.delete('/bookings/:id', async (req, res) => {
      const { id, email } = req.query
      const requestBooking = await bookingCollection.findOne({
        _id: new ObjectId(id)
      })
      try {
        if (!requestBooking || requestBooking.email !== email) {
          res.status(400)
        } else {
          const result = await bookingCollection.deleteOne({ _id: new ObjectId(id) })
          res.status(200).send(result)
        }
      } catch (err) {
        res.status(500).send(err)
      }
    })

    // post a message
    app.post('/messages', async (req, res) => {
      const { name, email, subject, message } = req.body
      try {
        const result = await messageCollection.insertOne({
          name,
          email,
          subject,
          message
        })
        res.status(200).send(result)
      } catch (err) {
        res.status(500).send(err)
      }
    })

    // get all messages
    app.get('/messages', async (req, res) => {
      try {
        const result = await messageCollection.find().toArray()
        res.status(200).send(result)
      } catch (err) {
        res.status(500).send(err)
      }
    })

    // post a subscriber
    app.post('/subscribers', async (req, res) => {
      const { email } = req.body
      const existingSubscriber = await subscriberCollection.findOne({ email })
      try {
        if (existingSubscriber) {
          res.status(400).send({ message: 'Subscriber already exists' })
        } else {
          const result = await subscriberCollection.insertOne({ 
            email,
            subscribedAt: new Date()
          })
          res.status(200).send(result)
        }
      } catch (err) {
        res.status(500).send(err)
      }
    })

    // get all subscribers
    app.get('/subscribers', async (req, res) => {
      try {
        const result = await subscriberCollection.find().toArray()
        res.status(200).send(result)
      } catch (err) {
        res.status(500).send(err)
      }
    })

    // post a new user
    app.post('/user', async (req, res) => {
      const {
        displayName,
        email,
        photoURL,
        phoneNumber,
        createdAt,
        lastLoginAt,
        password
      } = req.body
      try {
        const existingUser = await userCollection.findOne({ email })
        // console.log(updatedUser)
        const usersCount = await userCollection.countDocuments()
        let updatedUser
        // if the user is New
        if (!existingUser) {
          updatedUser = {
            id: usersCount + 1,
            name: displayName,
            email,
            isAvailable: true,
            title: '',
            bio: '',
            photoURL,
            coverPhotoURL: '',
            phoneNumber,
            address: '',
            fbAddress: '',
            linkedInAddress: '',
            twitterAddress: '',
            isVerified: false,
            createdAt,
            loggedInData: [lastLoginAt],
            services: [],
            bookedServices: [],
            earningHistory: [],
            spendingHistory: [],
            password
          }
          const result = await userCollection.insertOne(updatedUser)
          res.status(200).send(result)
        } else {
          updatedUser = {
            ...existingUser,
            name: existingUser.name || displayName,
            photoURL: existingUser.photoURL || photoURL,
            createdAt: createdAt,
            loggedInData: [...existingUser.loggedInData, lastLoginAt],
            password: existingUser.password || password
          }
          const filter = { email }
          const updatedDoc = { $set: updatedUser }
          const options = { upsert: true }
          const result = await userCollection.updateOne(
            filter,
            updatedDoc,
            options
          )
          res.status(200).send(result)
        }
      } catch (err) {
        res.status(500).send({ err, message: 'server error' })
      }
    })

    // get a user data
    app.get('/users/:email', async (req, res) => {
      const email = req.params.email
      try {
        const result = await userCollection.findOne({ email })
        res.status(200).send(result)
      } catch (err) {
        console.log('Error occurred responding email get api')
        res.status(500).send(err)
      }
    })

    // update existing user info
    app.patch('/users', async (req, res) => {
      const {
        email,
        displayName,
        photoURL,
        title,
        bio,
        coverPhotoURL,
        address,
        phoneNumber,
        fbAddress,
        linkedInAddress,
        twitterAddress
      } = req.body

      const existingUser = await userCollection.findOne({ email })

      try {
        const filter = { email }
        const updatedDoc = {
          $set: {
            id: existingUser.id || usersCount + 1,
            displayName,
            photoURL,
            title,
            bio,
            coverPhotoURL,
            address,
            phoneNumber,
            fbAddress,
            linkedInAddress,
            twitterAddress,
            isAvailable: existingUser.isAvailable || true,
            isVerified: existingUser.isVerified || false
          }
        }
        const options = { upsert: true }
        const result = await userCollection.updateOne(
          filter,
          updatedDoc,
          options
        )
        res.status(200).send(result)
      } catch (err) {
        res.status(500).send(err)
      }
    })
  } finally {
    // Uncomment this line if you want to keep the connection open
    // await client.close();
  }
}

run().catch(console.dir)

app.listen(port, () => {
  console.log('This server is running in the port no: ', port)
})
