package com.cubescrambler.app

import android.app.Application
import android.content.Context
import android.util.Log
import androidx.datastore.core.DataStore
import androidx.datastore.core.handlers.ReplaceFileCorruptionHandler
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.emptyPreferences
import androidx.datastore.preferences.preferencesDataStore
import com.cubescrambler.app.data.AppSettings
import com.cubescrambler.app.data.SettingsRepository
import com.cubescrambler.app.ui.theme.ThemeMode
import java.io.IOException
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.distinctUntilChanged
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

private const val TAG = "AppContainer"

private val Context.settingsDataStore: DataStore<Preferences> by
  preferencesDataStore(
    name = "cube_scrambler_settings",
    corruptionHandler = ReplaceFileCorruptionHandler { emptyPreferences() },
  )

/** Manual dependency injection container for app-scoped services and repositories. */
class AppContainer(
  val application: Application,
) {
  val applicationScope: CoroutineScope = CoroutineScope(SupervisorJob() + Dispatchers.Default)

  val settingsRepository: SettingsRepository =
    SettingsRepository(application.applicationContext.settingsDataStore)

  val settings: StateFlow<AppSettings> =
    settingsRepository.settings.stateIn(
      scope = applicationScope,
      started = SharingStarted.Eagerly,
      initialValue = AppSettings(),
    )

  val themeMode: StateFlow<ThemeMode> =
    settings
      .map { it.themeMode }
      .distinctUntilChanged()
      .stateIn(
        scope = applicationScope,
        started = SharingStarted.Eagerly,
        initialValue = AppSettings().themeMode,
      )

  fun setThemeMode(mode: ThemeMode) {
    applicationScope.launch {
      try {
        settingsRepository.setThemeMode(mode)
      } catch (e: IOException) {
        Log.w(TAG, "Failed to persist theme mode", e)
      }
    }
  }
}

class CubeScramblerApplication : Application() {
  lateinit var appContainer: AppContainer
    private set

  override fun onCreate() {
    super.onCreate()
    appContainer = AppContainer(this)
  }
}
