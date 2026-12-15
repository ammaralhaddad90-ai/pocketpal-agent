package com.pocketpal

import android.content.Intent
import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.uimanager.ViewManager

class OrbotPackage : ReactPackage {
  override fun createNativeModules(context: ReactApplicationContext): List<NativeModule> =
      listOf(OrbotLauncher(context))

  override fun createViewManagers(context: ReactApplicationContext): List<ViewManager<*, *>> =
      emptyList()
}

class OrbotLauncher(private val context: ReactApplicationContext) :
    ReactContextBaseJavaModule(context) {
  override fun getName() = "OrbotLauncher"

  @ReactMethod
  fun open(promise: Promise) {
    try {
      val intent = context.packageManager.getLaunchIntentForPackage("org.torproject.android")
      if (intent == null) {
        promise.resolve(false)
        return
      }
      context.startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
      promise.resolve(true)
    } catch (error: RuntimeException) {
      promise.reject("ORBOT_OPEN_FAILED", error)
    }
  }
}
