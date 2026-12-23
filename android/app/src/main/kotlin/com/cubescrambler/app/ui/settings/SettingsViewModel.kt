package com.cubescrambler.app.ui.settings

import android.util.Log
import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.viewModelScope
import androidx.lifecycle.viewmodel.initializer
import androidx.lifecycle.viewmodel.viewModelFactory
import com.cubescrambler.app.data.AppSettings
import com.cubescrambler.app.data.SettingsRepository
import com.cubescrambler.app.ui.theme.ThemeMode
import java.io.IOException
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.receiveAsFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

/** One-shot UI events emitted by [SettingsViewModel]. */
sealed interface SettingsEvent {
  data object ShowResetUndoSnackbar : SettingsEvent
}

/**
 * ViewModel for the Settings screen, exposing current [AppSettings], IO-safe preference mutators,
 * and a Reset-to-Defaults flow backed by an in-memory Undo snapshot.
 */
class SettingsViewModel(
  private val settingsRepository: SettingsRepository,
  initialSettings: AppSettings = AppSettings(),
  private val onError: (String, IOException) -> Unit = { msg, e -> Log.w(TAG, msg, e) },
) : ViewModel() {
  val settings: StateFlow<AppSettings> =
    settingsRepository.settings.stateIn(
      scope = viewModelScope,
      started = SharingStarted.WhileSubscribed(5_000),
      initialValue = initialSettings,
    )

  private val _events = Channel<SettingsEvent>(Channel.BUFFERED)
  val events: Flow<SettingsEvent> = _events.receiveAsFlow()

  private var lastResetSnapshot: AppSettings? = null

  fun setThemeMode(mode: ThemeMode) {
    viewModelScope.launch {
      try {
        settingsRepository.setThemeMode(mode)
      } catch (e: IOException) {
        onError("Failed to persist theme mode", e)
      }
    }
  }

  fun setScramblerTextScale(scale: Int) {
    viewModelScope.launch {
      try {
        settingsRepository.setScramblerTextScale(scale)
      } catch (e: IOException) {
        onError("Failed to persist scrambler text scale", e)
      }
    }
  }

  fun setScramblerCubeScale(scale: Int) {
    viewModelScope.launch {
      try {
        settingsRepository.setScramblerCubeScale(scale)
      } catch (e: IOException) {
        onError("Failed to persist scrambler cube scale", e)
      }
    }
  }

  fun resetToDefaults() {
    viewModelScope.launch {
      try {
        val snapshot = settingsRepository.settings.first()
        settingsRepository.resetToDefaults()
        lastResetSnapshot = snapshot
        _events.send(SettingsEvent.ShowResetUndoSnackbar)
      } catch (e: IOException) {
        onError("Failed to reset settings to defaults", e)
      }
    }
  }

  fun undoReset() {
    val snapshot = lastResetSnapshot ?: return
    viewModelScope.launch {
      try {
        settingsRepository.restoreSettings(snapshot)
        if (lastResetSnapshot === snapshot) {
          lastResetSnapshot = null
        }
      } catch (e: IOException) {
        onError("Failed to restore previous settings", e)
      }
    }
  }

  companion object {
    private const val TAG = "SettingsViewModel"

    fun factory(
      settingsRepository: SettingsRepository,
      initialSettings: () -> AppSettings,
    ): ViewModelProvider.Factory = viewModelFactory {
      initializer {
        SettingsViewModel(
          settingsRepository = settingsRepository,
          initialSettings = initialSettings(),
        )
      }
    }
  }
}
