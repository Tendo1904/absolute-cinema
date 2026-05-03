const startBtn = document.getElementById("start") as HTMLButtonElement;

const localVideo = document.getElementById("localVideo") as HTMLVideoElement;
const remoteVideo = document.getElementById("remoteVideo") as HTMLVideoElement;

startBtn.onclick = async () => await selectSource();

async function selectSource() {
    const sources = await window.electron.listSources();
    const list = document.createElement("div");

    sources.map((source: any, i: number) => {
        const item = document.createElement("div");

        item.innerHTML = `
            <img src="${source.thumbnail}" width="100"/>
            <p>${source.name}</p>
        `;

        item.onclick = async () => {
            console.log(i);
            try {
                await window.electron.getSource(i);
            } catch (e) {
                console.error(e);
            }
            await startStream();
        }

        list.appendChild(item);
    });
    document.body.appendChild(list)
}

async function startStream() {
    const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true,
    });

    localVideo.srcObject = stream;
    
    const peerConnection1 = new RTCPeerConnection();
    const peerConnection2 = new RTCPeerConnection();

    peerConnection1.onicecandidate = e => {
        if (e.candidate) peerConnection2.addIceCandidate(e.candidate);
    };

    peerConnection2.onicecandidate = e => {
        if (e.candidate) peerConnection1.addIceCandidate(e.candidate);
    };

    peerConnection2.ontrack = e => {
        if (e.streams && e.streams[0]) {
            remoteVideo.srcObject = e.streams[0];
        }
    };

    stream.getTracks().forEach(track => {
        peerConnection1.addTrack(track, stream);
    });

    const offer = await peerConnection1.createOffer();
    await peerConnection1.setLocalDescription(offer);
    await peerConnection2.setRemoteDescription(offer);

    const answer = await peerConnection2.createAnswer();
    await peerConnection2.setLocalDescription(answer);
    await peerConnection1.setRemoteDescription(answer);
};