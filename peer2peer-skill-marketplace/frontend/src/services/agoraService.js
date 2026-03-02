import AgoraRTC from "agora-rtc-sdk-ng";

const APP_ID = "3c6305e236204c6e88b3ffcff01ec800";

class AgoraService {
    constructor() {
        this.client = AgoraRTC.createClient({ mode: "rtc", codec: "vp8" });
        this.localAudioTrack = null;
        this.localVideoTrack = null;
        this.joinPromise = null;
    }

    async join(channel, uid = null) {
        if (this.joinPromise) {
            console.log("Agora: Join already in progress, awaiting existing promise...");
            return this.joinPromise;
        }

        this.joinPromise = (async () => {
            try {
                const state = this.client.connectionState;
                if (state !== "DISCONNECTED") {
                    console.log(`Agora: Client in state ${state}, skipping fresh join.`);
                    return {
                        localAudioTrack: this.localAudioTrack,
                        localVideoTrack: this.localVideoTrack,
                        uid: this.client.uid
                    };
                }

                console.log(`Agora: Joining channel "${channel}" with AppID "${APP_ID}"`);
                await this.client.join(APP_ID, channel, null, uid);

                if (!this.localAudioTrack) {
                    this.localAudioTrack = await AgoraRTC.createMicrophoneAudioTrack();
                }
                if (!this.localVideoTrack) {
                    this.localVideoTrack = await AgoraRTC.createCameraVideoTrack();
                }

                await this.client.publish([this.localAudioTrack, this.localVideoTrack]);

                return {
                    localAudioTrack: this.localAudioTrack,
                    localVideoTrack: this.localVideoTrack,
                    uid: this.client.uid
                };
            } catch (err) {
                this.joinPromise = null;
                throw err;
            }
        })();

        return this.joinPromise;
    }

    async leave() {
        try {
            if (this.localAudioTrack) {
                this.localAudioTrack.stop();
                this.localAudioTrack.close();
                this.localAudioTrack = null;
            }
            if (this.localVideoTrack) {
                this.localVideoTrack.stop();
                this.localVideoTrack.close();
                this.localVideoTrack = null;
            }

            // Only leave if we are connected or connecting
            const state = this.client.connectionState;
            if (state === "CONNECTED" || state === "CONNECTING" || state === "DISCONNECTING") {
                await this.client.leave();
                console.log("Agora client left successfully");
            }
            this.joinPromise = null;
        } catch (err) {
            console.warn("Error during Agora leave:", err);
            this.joinPromise = null;
        }
    }

    onUserPublished(callback) {
        this.client.on("user-published", callback);
    }

    onUserUnpublished(callback) {
        this.client.on("user-unpublished", callback);
    }

    async subscribe(user, mediaType) {
        await this.client.subscribe(user, mediaType);
    }
}

export default new AgoraService();
