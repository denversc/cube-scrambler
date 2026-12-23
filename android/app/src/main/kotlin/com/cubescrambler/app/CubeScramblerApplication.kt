package com.cubescrambler.app

import android.app.Application
import android.content.Context
import androidx.datastore.core.DataStore
import androidx.datastore.core.handlers.ReplaceFileCorruptionHandler
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.emptyPreferences
import androidx.datastore.preferences.preferencesDataStore
import com.cubescrambler.app.data.SettingsRepository

private val Context.settingsDataStore: DataStore<Preferences> by
  preferencesDataStore(
    name = "cube_scrambler_settings",
    corruptionHandler = ReplaceFileCorruptionHandler { emptyPreferences() },
  )

/** Manual dependency injection container for app-scoped services and repositories. */
class AppContainer(
  val application: Application,
) {
  val settingsRepository: SettingsRepository =
    SettingsRepository(application.applicationContext.settingsDataStore)
}

class CubeScramblerApplication : Application() {
  lateinit var appContainer: AppContainer
    private set

  override fun onCreate() {
    super.onCreate()
    appContainer = AppContainer(this)
  }
}
