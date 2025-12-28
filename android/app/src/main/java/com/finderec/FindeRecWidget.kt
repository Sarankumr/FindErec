package com.finderec

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.graphics.BitmapFactory
import android.net.Uri
import android.util.Base64
import android.util.Log
import android.view.View
import android.widget.RemoteViews

class FindeRecWidget : AppWidgetProvider() {

    override fun onReceive(context: Context, intent: Intent) {
        Log.d("FindeRecWidget", "Received intent with action: ${intent.action}")
        super.onReceive(context, intent)
        when (intent.action) {
            "com.finderec.UPDATE_WIDGET_TEXT",
            AppWidgetManager.ACTION_APPWIDGET_UPDATE -> {
                Log.d("FindeRecWidget", "Handling UPDATE_WIDGET_TEXT or APPWIDGET_UPDATE")
                forceWidgetUpdate(context)
            }
            "com.finderec.CLEAR_WIDGET_DATA" -> {
                Log.d("FindeRecWidget", "Handling CLEAR_WIDGET_DATA")
                clearWidgetData(context)
                forceWidgetUpdate(context)
            }
        }
    }

    override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
        Log.d("FindeRecWidget", "onUpdate called for widget IDs: ${appWidgetIds.joinToString()}")
        for (appWidgetId in appWidgetIds) {
            updateAppWidget(context, appWidgetManager, appWidgetId)
        }
    }

    override fun onEnabled(context: Context) {
        Log.d("FindeRecWidget", "Widget enabled")
    }

    override fun onDisabled(context: Context) {
        Log.d("FindeRecWidget", "Widget disabled")
    }
}

internal fun updateAppWidget(
    context: Context,
    appWidgetManager: AppWidgetManager,
    appWidgetId: Int
) {
    val sharedPreferences = context.getSharedPreferences("UserPrefs", Context.MODE_PRIVATE)
    val userName = sharedPreferences.getString("name", null)
    val memberId = sharedPreferences.getString("memberId", null)
    val qrBase64 = sharedPreferences.getString("qrCodeBase64", null)
    val websiteLink = sharedPreferences.getString("websiteLink", "https://finderec.com") ?: "https://finderec.com"
    Log.d("FindeRecWidget", "Updating widget ID: $appWidgetId with name=$userName, memberId=$memberId, qrCode=$qrBase64, websiteLink=$websiteLink")

    val views = RemoteViews(context.packageName, R.layout.finde_rec_widget)

    if (!memberId.isNullOrEmpty()) {
        // Logged-in UI
        Log.d("FindeRecWidget", "Showing logged-in UI for memberId: $memberId")
        views.setViewVisibility(R.id.logged_in_container, View.VISIBLE)
        views.setViewVisibility(R.id.logged_out_container, View.GONE)

        // Capitalized name
        val capitalizedName = (userName ?: "User").split(" ")
            .joinToString(" ") { it.replaceFirstChar { char -> char.uppercaseChar() } }
        views.setTextViewText(R.id.widget_user_name, capitalizedName)
        views.setTextViewText(R.id.widget_member_id, "eREC ID - $memberId")

        // Set QR code
        if (!qrBase64.isNullOrEmpty()) {
            try {
                val imageBytes = Base64.decode(qrBase64, Base64.DEFAULT)
                val bitmap = BitmapFactory.decodeByteArray(imageBytes, 0, imageBytes.size)
                views.setImageViewBitmap(R.id.widget_qr_code, bitmap)
                Log.d("FindeRecWidget", "QR code set successfully")
            } catch (e: Exception) {
                Log.e("FindeRecWidget", "Failed to decode QR code Base64", e)
                views.setImageViewResource(R.id.widget_qr_code, R.drawable.ic_qr_code)
            }
        } else {
            Log.d("FindeRecWidget", "No QR code provided, using default")
            views.setImageViewResource(R.id.widget_qr_code, R.drawable.ic_qr_code)
        }

        // Website click
        val websiteIntent = Intent(Intent.ACTION_VIEW, Uri.parse(websiteLink))
        val websitePendingIntent = PendingIntent.getActivity(
            context, 1, websiteIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        views.setOnClickPendingIntent(R.id.widget_website, websitePendingIntent)

        // Share button
        val shareMessage = """
            Member Name: $capitalizedName
            eREC ID: $memberId
            
            To find individuals listed as my emergency contacts, click on:
            My eREC: $websiteLink
            Or visit https://finderec.com
            Or call toll-free 888-514-eREC (3732)
        """.trimIndent()

        val shareIntent = Intent(Intent.ACTION_SEND).apply {
            type = "text/plain"
            putExtra(Intent.EXTRA_TEXT, shareMessage)
        }
        val sharePendingIntent = PendingIntent.getActivity(
            context, 2, Intent.createChooser(shareIntent, "Share via"),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        views.setOnClickPendingIntent(R.id.btn_share, sharePendingIntent)

        // View button (deep link)
        val viewIntent = Intent(context, MainActivity::class.java).apply {
            action = Intent.ACTION_VIEW
            data = Uri.parse("finderec://app/register")
        }
        val viewPendingIntent = PendingIntent.getActivity(
            context, 3, viewIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        views.setOnClickPendingIntent(R.id.btn_view, viewPendingIntent)
    } else {
        // Logged-out UI
        Log.d("FindeRecWidget", "Showing logged-out UI")
        views.setViewVisibility(R.id.logged_in_container, View.GONE)
        views.setViewVisibility(R.id.logged_out_container, View.VISIBLE)

        // Login button (deep link)
        val loginIntent = Intent(context, MainActivity::class.java).apply {
            action = Intent.ACTION_VIEW
            data = Uri.parse("finderec://app/login")
        }
        val loginPendingIntent = PendingIntent.getActivity(
            context, 4, loginIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        views.setOnClickPendingIntent(R.id.btn_login, loginPendingIntent)
    }

    appWidgetManager.updateAppWidget(appWidgetId, views)
    Log.d("FindeRecWidget", "Widget ID $appWidgetId updated")
}

fun forceWidgetUpdate(context: Context) {
    val appWidgetManager = AppWidgetManager.getInstance(context)
    val component = ComponentName(context, FindeRecWidget::class.java)
    val widgetIds = appWidgetManager.getAppWidgetIds(component)
    Log.d("FindeRecWidget", "Forcing update for widget IDs: ${widgetIds.joinToString()}")

    widgetIds.forEach {
        updateAppWidget(context, appWidgetManager, it)
    }
}

fun clearWidgetData(context: Context) {
    context.getSharedPreferences("UserPrefs", Context.MODE_PRIVATE)
        .edit()
        .clear()
        .apply()
    Log.d("FindeRecWidget", "Cleared all widget data")
}