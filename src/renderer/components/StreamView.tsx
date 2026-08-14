import { useEffect, useRef, useState } from 'react'

type Source = {
  id: number
  name: string
  thumbnail: string
}

type Mode = 'select' | 'stream'

export default function StreamView() {
    const localRef = useRef<HTMLVideoElement>(null)
    const remoteRef = useRef<HTMLVideoElement>(null)

    const streamRef = useRef<MediaStream | null>(null)
    const pc1Ref = useRef<RTCPeerConnection | null>(null)
    const pc2Ref = useRef<RTCPeerConnection | null>(null)

    const [mode, setMode] = useState<Mode>('select')
    const [sources, setSources] = useState<Source[]>([])
    const [activeView, setActiveView] = useState<'local' | 'remote'>('local')

    async function loadSources() {
        const list = await window.electron.listSources();
        setSources(list);
    }

    async function selectSource(id: number) {
        await window.electron.getSource(id);

        setMode('stream');
    }

    useEffect(() => {
        if (mode === 'stream') {
            startStream();
        }
    }, [mode]);

    async function startStream() {
        const stream = await navigator.mediaDevices.getDisplayMedia({
            video: true,
            audio: true
        })

        streamRef.current = stream;

        if (localRef.current) {
            localRef.current.srcObject = stream;
            await localRef.current.play().catch(() => {});
        }

        const pc1 = new RTCPeerConnection();
        const pc2 = new RTCPeerConnection();

        pc1Ref.current = pc1;
        pc2Ref.current = pc2;

        pc1.onicecandidate = e => {
            if (e.candidate) pc2.addIceCandidate(e.candidate);
        }

        pc2.onicecandidate = e => {
            if (e.candidate) pc1.addIceCandidate(e.candidate);
        }

        pc2.ontrack = e => {
            if (remoteRef.current && e.streams[0]) {
                remoteRef.current.srcObject = e.streams[0];
            }
        }

        stream.getTracks().forEach(track => {
            pc1.addTrack(track, stream);
        })

        console.log(localRef.current);
        console.log(pc1Ref.current);
        

        const offer = await pc1.createOffer();
        await pc1.setLocalDescription(offer);
        await pc2.setRemoteDescription(offer);

        const answer = await pc2.createAnswer();
        await pc2.setLocalDescription(answer);
        await pc1.setRemoteDescription(answer);
    }

    function stopStream() {
        streamRef.current?.getTracks().forEach(t => t.stop());

        pc1Ref.current?.close();
        pc2Ref.current?.close();

        streamRef.current = null;
        pc1Ref.current = null;
        pc2Ref.current = null;

        if (localRef.current) localRef.current.srcObject = null;
        if (remoteRef.current) remoteRef.current.srcObject = null;

        setMode('select');
    }

    function toggleFullscreen(target: 'local' | 'remote') {
        const el = target === 'local' ? localRef.current : remoteRef.current;
        if (!el) return

        if (!document.fullscreenElement) {
            el.requestFullscreen();
        } else {
            document.exitFullscreen();
        }
    }

    return (
        <div className="stream-container">

        {/*CONTROLS*/}
        <div className="controls">

            {mode === 'stream' && (
            <>
                <button onClick={() => setMode('select')}>
                Change source
                </button>

                <button onClick={() => toggleFullscreen(activeView)}>
                Fullscreen ({activeView})
                </button>

                <button onClick={stopStream}>
                Stop
                </button>
            </>
            )}

        </div>

        {/*SELECT MODE*/}
        {mode === 'select' && (
            <div>
            <button onClick={loadSources}>
                Load sources
            </button>

            <button onClick={window.electron.clientConnect}>
                Connect
            </button>

            <button onClick={window.electron.clientDisconnect}>
                Disconnect
            </button>

            <div className="sources">
                {sources.map((src, idx) => (
                <div
                    key={src.id}
                    className="source-item"
                    onClick={() => selectSource(idx)}
                >
                    <img src={src.thumbnail} />
                    <span>{src.name}</span>
                </div>
                ))}
            </div>
            </div>
        )}

        {/*STREAM MODE*/}
        {mode === 'stream' && (
            <>
            <div className="view-switch">
                <button onClick={() => setActiveView('local')}>
                Local
                </button>
                <button onClick={() => setActiveView('remote')}>
                Remote
                </button>
            </div>

            <div className="videos">

                {/*VIDEO*/}

                <video
                ref={localRef}
                autoPlay
                playsInline
                muted
                style={{
                    display: activeView === 'local' ? 'block' : 'none'
                }}
                />

                <video
                ref={remoteRef}
                autoPlay
                playsInline
                style={{
                    display: activeView === 'remote' ? 'block' : 'none'
                }}
                />

            </div>
            </>
        )}

        </div>
    )
}