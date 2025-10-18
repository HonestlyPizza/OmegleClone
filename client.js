const socket = io();

let localStream;
let remoteStream;
let peerConnection;
let isVideoEnabled = true;
let isAudioEnabled = true;

const configuration = {
    iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' }
    ]
};

// DOM elements
const localVideo = document.getElementById('localVideo');
const remoteVideo = document.getElementById('remoteVideo');
const startBtn = document.getElementById('startBtn');
const nextBtn = document.getElementById('nextBtn');
const stopBtn = document.getElementById('stopBtn');
const toggleVideoBtn = document.getElementById('toggleVideoBtn');
const toggleAudioBtn = document.getElementById('toggleAudioBtn');
const chatInput = document.getElementById('chatInput');
const sendBtn = document.getElementById('sendBtn');
const chatBox = document.getElementById('chatBox');
const statusText = document.getElementById('statusText');
const onlineCount = document.getElementById('onlineCount');
const waitingMessage = document.getElementById('waitingMessage');

// Event listeners
startBtn.addEventListener('click', start);
nextBtn.addEventListener('click', findNext);
stopBtn.addEventListener('click', stop);
toggleVideoBtn.addEventListener('click', toggleVideo);
toggleAudioBtn.addEventListener('click', toggleAudio);
sendBtn.addEventListener('click', sendMessage);
chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !sendBtn.disabled) {
        sendMessage();
    }
});

// Socket event listeners
socket.on('waiting', () => {
    updateStatus('Looking for someone...');
    waitingMessage.classList.add('active');
});

socket.on('matched', async (data) => {
    updateStatus('Connected to stranger');
    waitingMessage.classList.remove('active');
    addSystemMessage('Stranger connected. Say hi!');
    
    await createPeerConnection();
    
    if (data.shouldCreateOffer) {
        const offer = await peerConnection.createOffer();
        await peerConnection.setLocalDescription(offer);
        socket.emit('offer', offer);
    }
});

socket.on('offer', async (offer) => {
    if (!peerConnection) {
        await createPeerConnection();
    }
    
    await peerConnection.setRemoteDescription(new RTCSessionDescription(offer));
    const answer = await peerConnection.createAnswer();
    await peerConnection.setLocalDescription(answer);
    socket.emit('answer', answer);
});

socket.on('answer', async (answer) => {
    await peerConnection.setRemoteDescription(new RTCSessionDescription(answer));
});

socket.on('ice-candidate', async (candidate) => {
    if (peerConnection && candidate) {
        await peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
    }
});

socket.on('partner-disconnected', () => {
    addSystemMessage('Stranger disconnected');
    updateStatus('Stranger disconnected. Click "Next" to find someone else.');
    closeConnection();
});

socket.on('chat-message', (message) => {
    addChatMessage(message, 'stranger');
});

socket.on('online-count', (count) => {
    onlineCount.textContent = `${count} online`;
});

// Functions
async function start() {
    try {
        localStream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: true
        });
        
        localVideo.srcObject = localStream;
        
        startBtn.disabled = true;
        nextBtn.disabled = false;
        stopBtn.disabled = false;
        toggleVideoBtn.disabled = false;
        toggleAudioBtn.disabled = false;
        chatInput.disabled = false;
        sendBtn.disabled = false;
        
        updateStatus('Looking for someone...');
        socket.emit('find-partner');
        waitingMessage.classList.add('active');
        
    } catch (error) {
        console.error('Error accessing media devices:', error);
        alert('Could not access camera/microphone. Please check permissions.');
    }
}

async function createPeerConnection() {
    peerConnection = new RTCPeerConnection(configuration);
    
    // Add local stream tracks to peer connection
    localStream.getTracks().forEach(track => {
        peerConnection.addTrack(track, localStream);
    });
    
    // Handle incoming remote stream
    peerConnection.ontrack = (event) => {
        if (!remoteStream) {
            remoteStream = new MediaStream();
            remoteVideo.srcObject = remoteStream;
        }
        remoteStream.addTrack(event.track);
    };
    
    // Handle ICE candidates
    peerConnection.onicecandidate = (event) => {
        if (event.candidate) {
            socket.emit('ice-candidate', event.candidate);
        }
    };
    
    // Handle connection state changes
    peerConnection.onconnectionstatechange = () => {
        console.log('Connection state:', peerConnection.connectionState);
        if (peerConnection.connectionState === 'connected') {
            updateStatus('Connected');
        }
    };
}

function closeConnection() {
    if (peerConnection) {
        peerConnection.close();
        peerConnection = null;
    }
    
    if (remoteStream) {
        remoteStream.getTracks().forEach(track => track.stop());
        remoteStream = null;
        remoteVideo.srcObject = null;
    }
}

function findNext() {
    closeConnection();
    chatBox.innerHTML = '';
    addSystemMessage('Looking for a new stranger...');
    updateStatus('Looking for someone...');
    socket.emit('find-partner');
    waitingMessage.classList.add('active');
}

function stop() {
    closeConnection();
    
    if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
        localStream = null;
        localVideo.srcObject = null;
    }
    
    socket.emit('disconnect-partner');
    
    startBtn.disabled = false;
    nextBtn.disabled = true;
    stopBtn.disabled = true;
    toggleVideoBtn.disabled = true;
    toggleAudioBtn.disabled = true;
    chatInput.disabled = true;
    sendBtn.disabled = true;
    
    chatBox.innerHTML = '';
    updateStatus('Click "Start" to begin');
    waitingMessage.classList.remove('active');
}

function toggleVideo() {
    if (localStream) {
        isVideoEnabled = !isVideoEnabled;
        localStream.getVideoTracks()[0].enabled = isVideoEnabled;
        toggleVideoBtn.style.opacity = isVideoEnabled ? '1' : '0.5';
        toggleVideoBtn.innerHTML = isVideoEnabled ? '<span>📹</span> Video' : '<span>🚫</span> Video';
    }
}

function toggleAudio() {
    if (localStream) {
        isAudioEnabled = !isAudioEnabled;
        localStream.getAudioTracks()[0].enabled = isAudioEnabled;
        toggleAudioBtn.style.opacity = isAudioEnabled ? '1' : '0.5';
        toggleAudioBtn.innerHTML = isAudioEnabled ? '<span>🎤</span> Audio' : '<span>🔇</span> Audio';
    }
}

function sendMessage() {
    const message = chatInput.value.trim();
    if (message) {
        socket.emit('chat-message', message);
        addChatMessage(message, 'you');
        chatInput.value = '';
    }
}

function addChatMessage(message, sender) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `chat-message ${sender}`;
    messageDiv.textContent = message;
    chatBox.appendChild(messageDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
}

function addSystemMessage(message) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'chat-message system';
    messageDiv.textContent = message;
    chatBox.appendChild(messageDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
}

function updateStatus(text) {
    statusText.textContent = text;
}
