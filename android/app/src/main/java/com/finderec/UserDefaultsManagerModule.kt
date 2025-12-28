package com.finderec

import android.content.Context
import android.content.Intent
import android.content.SharedPreferences
import android.os.Handler
import android.os.Looper
import android.util.Log
import com.facebook.react.bridge.*

class UserDefaultsManagerModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    private val sharedPreferences: SharedPreferences =
        reactContext.getSharedPreferences("UserPrefs", Context.MODE_PRIVATE)

    override fun getName(): String {
        return "UserDefaultsManager"
    }

    @ReactMethod
    fun saveUserInfo(name: String, memberId: String, qrCode: String, websiteLink: String) {
        Log.d("UserDefaultsManager", "Saving user info: name=$name, memberId=$memberId")

        sharedPreferences.edit()
            .putString("name", name)
            .putString("memberId", memberId)
            .putString("qrCodeBase64", qrCode)
            .putString("websiteLink", websiteLink)
            .apply()

        // ✅ Delay broadcast to ensure data is committed before widget tries to access it
        Handler(Looper.getMainLooper()).postDelayed({
            val context = reactApplicationContext
            val updateIntent = Intent("com.finderec.UPDATE_WIDGET_TEXT").apply {
                setPackage(context.packageName)
            }
            context.sendBroadcast(updateIntent)
            Log.d("UserDefaultsManager", "Sent delayed broadcast: com.finderec.UPDATE_WIDGET_TEXT")
        }, 500) // ⏱ 500ms delay
    }

    @ReactMethod
    fun getUserInfo(promise: Promise) {
        try {
            val name = sharedPreferences.getString("name", null)
            val memberId = sharedPreferences.getString("memberId", null)
            val qrCode = sharedPreferences.getString("qrCodeBase64", null)
            val websiteLink = sharedPreferences.getString("websiteLink", null)
            Log.d("UserDefaultsManager", "Retrieved user info: name=$name, memberId=$memberId")

            val result = Arguments.createMap().apply {
                putString("name", name)
                putString("memberId", memberId)
                putString("qrCodeBase64", qrCode)
                putString("websiteLink", websiteLink)
            }

            promise.resolve(result)
        } catch (e: Exception) {
            Log.e("UserDefaultsManager", "Error getting user info", e)
            promise.reject("GET_USER_INFO_ERROR", "Failed to get user info", e)
        }
    }

    @ReactMethod
    fun clearUserInfo() {
        val context = reactApplicationContext
        sharedPreferences.edit().clear().apply()

        val intent = Intent("com.finderec.CLEAR_WIDGET_DATA").apply {
            setPackage(context.packageName)
        }
        context.sendBroadcast(intent)
        Log.d("UserDefaultsManager", "Cleared user data and sent broadcast: com.finderec.CLEAR_WIDGET_DATA")
    }
}
