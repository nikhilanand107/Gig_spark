import AgoraRTC from "agora-rtc-sdk-ng";

const APP_ID = "3c6305e236204c6e88b3ffcff01ec800";

class AgoraService {
    constructor() {
        this.client = AgoraRTC.createClient({ mode: "rtc", codec: "vp8" });
        this.localAudioTrack = null;
        this.localVideoTrack = null;
        this.joinPromise = null;
        this.leaveInProgress = false;
    }

    async join(channel, uid = null) {
        if (this.leaveInProgress) {
            console.log("Agora: Await pending leave before joining...");
            while (this.leaveInProgress) {
                await new Promise(r => setTimeout(r, 100));
            }
        }

        if (this.joinPromise) {
            console.log("Agora: Join already in progress or completed, awaiting existing promise...");
            return this.joinPromise;
        }

        this.joinPromise = (async () => {
            try {
                const state = this.client.connectionState;
                console.log(`Agora: Current connection state: ${state}`);

                if (state !== "DISCONNECTED") {
                    console.log(`Agora: Client in state ${state},Returning existing tracks.`);
                    return {
                        localAudioTrack: this.localAudioTrack,
                        localVideoTrack: this.localVideoTrack,
                        uid: this.client.uid
                    };
                }

                if (window.location.protocol !== "https:" && window.location.hostname !== "localhost") {
                    console.warn("⚠️ Agora: Camera access might be blocked on non-secure non-localhost origin.");
                }

                console.log(`Agora: Joining channel "${channel}" with AppID "${APP_ID}"`);
                const joinedUid = await this.client.join(APP_ID, channel, null, uid);
                console.log(`Agora: Joined successfully with UID: ${joinedUid}`);

                if (!this.localAudioTrack) {
                    console.log("Agora: Creating microphone audio track...");
                    this.localAudioTrack = await AgoraRTC.createMicrophoneAudioTrack().catch(e => {
                        console.error("Mic creation failed:", e);
                        return null;
                    });
                }

                if (!this.localVideoTrack) {
                    console.log("Agora: Creating camera video track...");
                    const cameras = await AgoraRTC.getCameras();
                    console.log("Agora: Available cameras:", cameras.map(c => c.label));
                    this.localVideoTrack = await AgoraRTC.createCameraVideoTrack().catch(e => {
                        console.error("Camera creation failed:", e);
                        return null;
                    });
                }

                const tracksToPublish = [this.localAudioTrack, this.localVideoTrack].filter(Boolean);
                if (tracksToPublish.length > 0) {
                    console.log(`Agora: Attempting to publish ${tracksToPublish.length} local tracks...`);
                    try {
                        await this.client.publish(tracksToPublish);
                        console.log("Agora: Tracks published successfully. Publisher state:", this.client.localTracks.length);
                    } catch (publishErr) {
                        console.error("Agora: Critical error during publish:", publishErr);
                        throw publishErr;
                    }
                } else {
                    console.warn("Agora: No local tracks created to publish.");
                }

                return {
                    localAudioTrack: this.localAudioTrack,
                    localVideoTrack: this.localVideoTrack,
                    uid: this.client.uid
                };
            } catch (err) {
                console.error("Agora Error in join process:", err);
                this.joinPromise = null;
                // Ensure we always throw an Error object
                if (err instanceof Error) {
                    throw err;
                } else {
                    const error = new Error(typeof err === "string" ? err : "Agora join failed");
                    error.originalError = err;
                    throw error;
                }
            }
        })();

        return this.joinPromise;
    }

    async leave() {
        if (this.leaveInProgress) return;
        this.leaveInProgress = true;

        try {
            console.log("Agora Service: Leaving and closing tracks...");

            // Remove all custom listeners to prevent leaks
            this.client.removeAllListeners("user-published");
            this.client.removeAllListeners("user-unpublished");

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

            const state = this.client.connectionState;
            if (state !== "DISCONNECTED") {
                await this.client.leave();
                console.log("Agora client left successfully");
            }
        } catch (err) {
            console.warn("Error during Agora leave:", err);
        } finally {
            this.joinPromise = null;
            this.leaveInProgress = false;
        }
    }

    onUserPublished(callback) {
        console.log("Agora: Registering user-published listener");
        this.client.on("user-published", callback);
    }

    onUserUnpublished(callback) {
        console.log("Agora: Registering user-unpublished listener");
        this.client.on("user-unpublished", callback);
    }

    getRemoteUsers() {
        return this.client.remoteUsers;
    }

    async subscribe(user, mediaType) {
        await this.client.subscribe(user, mediaType);
    }

    async refreshVideoTrack() {
        if (this.localVideoTrack) {
            this.localVideoTrack.stop();
            this.localVideoTrack.close();
            this.localVideoTrack = null;
        }
        this.localVideoTrack = await AgoraRTC.createCameraVideoTrack().catch(e => {
            console.error("Agora: Failed to create new camera track on refresh:", e);
            throw e;
        });

        const state = this.client.connectionState;
        if (state === "CONNECTED") {
            console.log("Agora: Publishing refreshed video track...");
            await this.client.publish(this.localVideoTrack);
        }

        return this.localVideoTrack;
    }
}

export default new AgoraService();
