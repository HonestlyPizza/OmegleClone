# Random Video Chat

A real-time video chat application similar to Omegle, built with WebRTC, Socket.io, and Node.js. Connect with random strangers for video and text chat!

## Features

- 📹 Real-time peer-to-peer video chat using WebRTC (completely free!)
- 💬 Text chat functionality
- 🔄 "Next" button to find a new chat partner
- 🎤 Toggle audio on/off
- 📹 Toggle video on/off
- 👥 See how many users are online
- 📱 Responsive design for mobile and desktop

## Technology Stack

- **Frontend**: HTML, CSS, JavaScript
- **Backend**: Node.js, Express
- **Real-time Communication**: Socket.io for signaling
- **Video/Audio**: WebRTC (peer-to-peer, no video hosting costs!)

## Why WebRTC is Free

WebRTC uses peer-to-peer connections, meaning video and audio streams directly between users' browsers without going through a server. This eliminates the need for expensive video hosting services. The only server component handles "signaling" (helping users find and connect to each other), which is very lightweight.

## Installation

1. Make sure you have [Node.js](https://nodejs.org/) installed (version 14 or higher)

2. Install dependencies:
   ```bash
   npm install
   ```

## Running the Application

1. Start the server:
   ```bash
   npm start
   ```

   Or for development with auto-restart:
   ```bash
   npm run dev
   ```

2. Open your browser and navigate to:
   ```
   http://localhost:3000
   ```

3. To test with multiple users, open multiple browser windows or tabs

## Usage

1. Click the **"Start"** button to enable your camera and microphone
2. Wait to be matched with a random stranger
3. Once connected, you can:
   - Video chat with the stranger
   - Send text messages
   - Toggle your camera/microphone on/off
   - Click **"Next"** to find a new partner
   - Click **"Stop"** to end the session

## Important Notes

### Browser Permissions
- The app requires camera and microphone permissions
- On first use, your browser will ask for permission to access these devices
- Make sure to allow access for the app to work

### HTTPS Requirement for Production
- WebRTC requires HTTPS in production (except for localhost)
- If deploying to a server, you'll need an SSL certificate
- Services like Heroku, Vercel, or Netlify provide HTTPS automatically

### Testing Locally
- Open multiple browser tabs/windows to simulate different users
- You can also use different browsers or devices on the same network

## Deployment Options (Free)

### Option 1: Heroku
```bash
# Install Heroku CLI and login
heroku create your-app-name
git init
git add .
git commit -m "Initial commit"
git push heroku main
```

### Option 2: Render.com
1. Create a new Web Service
2. Connect your GitHub repository
3. Set build command: `npm install`
4. Set start command: `npm start`

### Option 3: Railway.app
1. Install Railway CLI: `npm install -g @railway/cli`
2. Run: `railway login`
3. Run: `railway init`
4. Run: `railway up`

## Customization

- Edit `style.css` to change the look and feel
- Modify `client.js` to add new features
- Update `server.js` to change matching logic or add rooms

## Troubleshooting

**Camera/Microphone not working:**
- Check browser permissions
- Make sure no other app is using your camera/microphone
- Try using Chrome or Firefox (best WebRTC support)

**Can't connect to other users:**
- Check your firewall settings
- Some corporate networks block WebRTC
- Try a different network or use a VPN

**Connection drops frequently:**
- Check your internet connection
- WebRTC requires stable connections for both users

## Security & Privacy Notes

- Video/audio streams are peer-to-peer and not recorded
- Be cautious about sharing personal information
- Consider adding user reporting features for production
- Implement content moderation for public deployment

## Future Enhancements

- [ ] Add user interests/tags for better matching
- [ ] Implement text-only chat option
- [ ] Add screen sharing capability
- [ ] Create private rooms with shareable links
- [ ] Add language preferences
- [ ] Implement user reporting system
- [ ] Add fun filters and effects

## License

MIT License - feel free to use and modify!

## Contributing

Pull requests are welcome! For major changes, please open an issue first to discuss what you would like to change.

---

**Have fun connecting with people around the world! 🌍**
