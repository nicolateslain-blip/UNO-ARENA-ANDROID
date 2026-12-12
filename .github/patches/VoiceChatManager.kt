package com.unoarena.app.data

import com.unoarena.app.BuildConfig
import android.content.Context
import com.google.firebase.auth.FirebaseAuth
import io.livekit.android.LiveKit
import io.livekit.android.room.Room
import kotlinx.coroutines.tasks.await
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL

class VoiceChatManager(context: Context) {
    private val appContext = context.applicationContext
    private var liveRoom: Room? = null

    suspend fun connect(roomCode: String, displayName: String) {
        val user = FirebaseAuth.getInstance().currentUser
            ?: error("Sign in is required before joining voice chat.")
        val idToken = user.getIdToken(false).await().token
            ?: error("Could not verify your account.")

        val endpoint = BuildConfig.VOICE_TOKEN_ENDPOINT
        require(endpoint.startsWith("https://")) {
            "Set VOICE_TOKEN_ENDPOINT in gradle.properties after deploying the Netlify voice-token function."
        }

        val response = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) {
            val connection = (URL(endpoint).openConnection() as HttpURLConnection).apply {
                requestMethod = "POST"
                connectTimeout = 15000
                readTimeout = 15000
                doOutput = true
                setRequestProperty("Content-Type", "application/json")
                setRequestProperty("Authorization", "Bearer $idToken")
            }
            try {
                connection.outputStream.use {
                    it.write(JSONObject()
                        .put("roomName", roomCode)
                        .put("displayName", displayName)
                        .toString().toByteArray())
                }
                val stream = if (connection.responseCode in 200..299) {
                    connection.inputStream
                } else {
                    connection.errorStream
                }
                val body = stream.bufferedReader().use { it.readText() }
                if (connection.responseCode !in 200..299) error("Voice token error: $body")
                JSONObject(body)
            } finally {
                connection.disconnect()
            }
        }

        val serverUrl = response.getString("serverUrl")
        val participantToken = response.getString("participantToken")
        liveRoom = LiveKit.create(appContext)
        liveRoom!!.connect(serverUrl, participantToken)
        liveRoom!!.localParticipant.setMicrophoneEnabled(true)
    }

    suspend fun setMicrophoneEnabled(enabled: Boolean): Boolean {
        val room = liveRoom ?: return false
        return room.localParticipant.setMicrophoneEnabled(enabled)
    }

    fun disconnect() {
        liveRoom?.disconnect()
        liveRoom = null
    }
}
