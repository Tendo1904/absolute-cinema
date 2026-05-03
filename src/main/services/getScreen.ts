import { desktopCapturer, session } from "electron";

export async function getSource(event: any, args: number) {
    const sources = await desktopCapturer.getSources({
        types: ['screen', 'window'],
        thumbnailSize: { width: 150, height: 100 },
    });
    console.log(args);
    session.defaultSession.setDisplayMediaRequestHandler(async (request, callback) => {
        callback({ video: sources[args], audio: 'loopback'});
    })
}