package com.cubescrambler.app.data

import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.PreferenceDataStoreFactory
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.emptyPreferences
import com.cubescrambler.app.ui.theme.ThemeMode
import com.cubescrambler.cube.Move
import java.io.IOException
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.flow
import kotlinx.coroutines.test.TestScope
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.rules.TemporaryFolder

class SettingsRepositoryTest {
  @get:Rule val tempFolder = TemporaryFolder()

  private fun TestScope.createDataStore(): DataStore<Preferences> =
    PreferenceDataStoreFactory.create(
      scope = backgroundScope,
      produceFile = { tempFolder.newFile("test_settings.preferences_pb") },
    )

  @Test
  fun emptyDataStoreEmitsExpectedDefaults() = runTest {
    val repository = SettingsRepository(createDataStore())

    val settings = repository.settings.first()

    assertEquals(ThemeMode.SYSTEM, settings.themeMode)
    assertNull(settings.lastScramble)
    assertEquals(100, settings.scramblerTextScale)
    assertEquals(100, settings.scramblerCubeScale)
    assertEquals(100, settings.algorithmCubeScale)
    assertEquals(100, settings.algorithmTextScale)
    assertFalse(settings.algOllEdgesCollapsed)
    assertFalse(settings.algOllCornersCollapsed)
    assertFalse(settings.algPllCornersCollapsed)
    assertFalse(settings.algPllEdgesCollapsed)
    assertEquals(TimerStartMode.HOLD, settings.timerStartMode)
    assertEquals(800, settings.timerHoldTimeMillis)
    assertEquals(TimerLayout.AUTO, settings.timerLayout)
    assertEquals(TimerRotation.DEG_0, settings.timerRotation)
    assertEquals(3, settings.timerDecimals)
    assertFalse(settings.timerHideWhileRunning)
    assertTrue(settings.timerKeepScreenOn)
    assertTrue(settings.timerHapticsEnabled)
  }

  @Test
  fun roundTripsAllEighteenFields() = runTest {
    val dataStore = createDataStore()
    val repository = SettingsRepository(dataStore)
    val scramble =
      listOf(Move.R, Move.U_PRIME, Move.F2, Move.M_PRIME, Move.E2, Move.X, Move.Z_PRIME)

    repository.setThemeMode(ThemeMode.DARK)
    repository.setLastScramble(scramble)
    repository.setScramblerTextScale(75)
    repository.setScramblerCubeScale(125)
    repository.setAlgorithmCubeScale(150)
    repository.setAlgorithmTextScale(175)
    repository.setAlgOllEdgesCollapsed(true)
    repository.setAlgOllCornersCollapsed(true)
    repository.setAlgPllCornersCollapsed(true)
    repository.setAlgPllEdgesCollapsed(true)
    repository.setTimerStartMode(TimerStartMode.INSTANT)
    repository.setTimerHoldTimeMillis(1_250)
    repository.setTimerLayout(TimerLayout.PADS)
    repository.setTimerRotation(TimerRotation.DEG_270)
    repository.setTimerDecimals(1)
    repository.setTimerHideWhileRunning(true)
    repository.setTimerKeepScreenOn(false)
    repository.setTimerHapticsEnabled(false)

    val settings = repository.settings.first()
    assertEquals(
      AppSettings(
        themeMode = ThemeMode.DARK,
        lastScramble = scramble,
        scramblerTextScale = 75,
        scramblerCubeScale = 125,
        algorithmCubeScale = 150,
        algorithmTextScale = 175,
        algOllEdgesCollapsed = true,
        algOllCornersCollapsed = true,
        algPllCornersCollapsed = true,
        algPllEdgesCollapsed = true,
        timerStartMode = TimerStartMode.INSTANT,
        timerHoldTimeMillis = 1_250,
        timerLayout = TimerLayout.PADS,
        timerRotation = TimerRotation.DEG_270,
        timerDecimals = 1,
        timerHideWhileRunning = true,
        timerKeepScreenOn = false,
        timerHapticsEnabled = false,
      ),
      settings,
    )

    val raw = dataStore.data.first()
    assertEquals("R U' F2 M' E2 x z'", raw[SettingsRepository.Keys.LAST_SCRAMBLE])
    assertEquals(270, raw[SettingsRepository.Keys.TIMER_ROTATION])
  }

  @Test
  fun clampsOutOfRangeValuesOnWrite() = runTest {
    val dataStore = createDataStore()
    val repository = SettingsRepository(dataStore)

    repository.setScramblerTextScale(10)
    repository.setScramblerCubeScale(999)
    repository.setAlgorithmCubeScale(49)
    repository.setAlgorithmTextScale(201)
    repository.setTimerHoldTimeMillis(-500)
    repository.setTimerDecimals(-1)

    val lowRaw = dataStore.data.first()
    assertEquals(AppSettings.MIN_SCALE, lowRaw[SettingsRepository.Keys.SCRAMBLER_TEXT_SCALE])
    assertEquals(AppSettings.MAX_SCALE, lowRaw[SettingsRepository.Keys.SCRAMBLER_CUBE_SCALE])
    assertEquals(AppSettings.MIN_SCALE, lowRaw[SettingsRepository.Keys.ALGORITHM_CUBE_SCALE])
    assertEquals(AppSettings.MAX_SCALE, lowRaw[SettingsRepository.Keys.ALGORITHM_TEXT_SCALE])
    assertEquals(
      AppSettings.MIN_TIMER_HOLD_TIME_MILLIS,
      lowRaw[SettingsRepository.Keys.TIMER_HOLD_TIME_MILLIS],
    )
    assertEquals(AppSettings.MIN_TIMER_DECIMALS, lowRaw[SettingsRepository.Keys.TIMER_DECIMALS])

    repository.setTimerHoldTimeMillis(25_000)
    repository.setTimerDecimals(9)

    val highRaw = dataStore.data.first()
    assertEquals(
      AppSettings.MAX_TIMER_HOLD_TIME_MILLIS,
      highRaw[SettingsRepository.Keys.TIMER_HOLD_TIME_MILLIS],
    )
    assertEquals(AppSettings.MAX_TIMER_DECIMALS, highRaw[SettingsRepository.Keys.TIMER_DECIMALS])
  }

  @Test
  fun clampsPrePopulatedOutOfRangeValuesOnRead() = runTest {
    val dataStore = createDataStore()
    dataStore.edit { prefs ->
      prefs[SettingsRepository.Keys.SCRAMBLER_TEXT_SCALE] = -10
      prefs[SettingsRepository.Keys.SCRAMBLER_CUBE_SCALE] = 500
      prefs[SettingsRepository.Keys.ALGORITHM_CUBE_SCALE] = 0
      prefs[SettingsRepository.Keys.ALGORITHM_TEXT_SCALE] = 250
      prefs[SettingsRepository.Keys.TIMER_HOLD_TIME_MILLIS] = 99_999
      prefs[SettingsRepository.Keys.TIMER_DECIMALS] = 42
    }

    val repository = SettingsRepository(dataStore)
    val high = repository.settings.first()
    assertEquals(AppSettings.MIN_SCALE, high.scramblerTextScale)
    assertEquals(AppSettings.MAX_SCALE, high.scramblerCubeScale)
    assertEquals(AppSettings.MIN_SCALE, high.algorithmCubeScale)
    assertEquals(AppSettings.MAX_SCALE, high.algorithmTextScale)
    assertEquals(AppSettings.MAX_TIMER_HOLD_TIME_MILLIS, high.timerHoldTimeMillis)
    assertEquals(AppSettings.MAX_TIMER_DECIMALS, high.timerDecimals)

    dataStore.edit { prefs ->
      prefs[SettingsRepository.Keys.TIMER_HOLD_TIME_MILLIS] = -1
      prefs[SettingsRepository.Keys.TIMER_DECIMALS] = -5
    }

    val low = repository.settings.first()
    assertEquals(AppSettings.MIN_TIMER_HOLD_TIME_MILLIS, low.timerHoldTimeMillis)
    assertEquals(AppSettings.MIN_TIMER_DECIMALS, low.timerDecimals)
  }

  @Test
  fun fallsBackToDefaultsForInvalidRawPreferenceValues() = runTest {
    val dataStore = createDataStore()
    dataStore.edit { prefs ->
      prefs[SettingsRepository.Keys.THEME_MODE] = "SEPIA"
      prefs[SettingsRepository.Keys.TIMER_START_MODE] = "VOICE"
      prefs[SettingsRepository.Keys.TIMER_LAYOUT] = "COMPACT"
      prefs[SettingsRepository.Keys.TIMER_ROTATION] = 45
      prefs[SettingsRepository.Keys.LAST_SCRAMBLE] = "R INVALID U"
    }

    val repository = SettingsRepository(dataStore)
    val invalid = repository.settings.first()
    assertEquals(ThemeMode.SYSTEM, invalid.themeMode)
    assertEquals(TimerStartMode.HOLD, invalid.timerStartMode)
    assertEquals(TimerLayout.AUTO, invalid.timerLayout)
    assertEquals(TimerRotation.DEG_0, invalid.timerRotation)
    assertNull(invalid.lastScramble)

    dataStore.edit { prefs -> prefs[SettingsRepository.Keys.LAST_SCRAMBLE] = "   \t  " }
    assertNull(repository.settings.first().lastScramble)
  }

  @Test
  fun setLastScrambleNullOrEmptyClearsStoredValue() = runTest {
    val dataStore = createDataStore()
    val repository = SettingsRepository(dataStore)

    repository.setLastScramble(listOf(Move.R, Move.U))
    assertEquals(listOf(Move.R, Move.U), repository.settings.first().lastScramble)

    repository.setLastScramble(null)
    assertNull(repository.settings.first().lastScramble)
    assertFalse(dataStore.data.first().contains(SettingsRepository.Keys.LAST_SCRAMBLE))

    repository.setLastScramble(listOf(Move.L2))
    assertEquals(listOf(Move.L2), repository.settings.first().lastScramble)

    repository.setLastScramble(emptyList())
    assertNull(repository.settings.first().lastScramble)
    assertFalse(dataStore.data.first().contains(SettingsRepository.Keys.LAST_SCRAMBLE))
  }

  @Test
  fun resetToDefaultsResetsAllSettingsWhilePreservingLastScramble() = runTest {
    val dataStore = createDataStore()
    val repository = SettingsRepository(dataStore)
    val scramble = listOf(Move.F, Move.B_PRIME, Move.D2)

    repository.setThemeMode(ThemeMode.LIGHT)
    repository.setLastScramble(scramble)
    repository.setScramblerTextScale(60)
    repository.setScramblerCubeScale(180)
    repository.setAlgorithmCubeScale(70)
    repository.setAlgorithmTextScale(190)
    repository.setAlgOllEdgesCollapsed(true)
    repository.setAlgOllCornersCollapsed(true)
    repository.setAlgPllCornersCollapsed(true)
    repository.setAlgPllEdgesCollapsed(true)
    repository.setTimerStartMode(TimerStartMode.INSTANT)
    repository.setTimerHoldTimeMillis(0)
    repository.setTimerLayout(TimerLayout.MINIMAL)
    repository.setTimerRotation(TimerRotation.DEG_180)
    repository.setTimerDecimals(0)
    repository.setTimerHideWhileRunning(true)
    repository.setTimerKeepScreenOn(false)
    repository.setTimerHapticsEnabled(false)

    repository.resetToDefaults()

    assertEquals(AppSettings(lastScramble = scramble), repository.settings.first())
  }

  @Test
  fun ioExceptionDuringReadEmitsDefaultSettings() = runTest {
    val failingDataStore =
      object : DataStore<Preferences> {
        override val data: Flow<Preferences> = flow { throw IOException("disk read failure") }

        override suspend fun updateData(
          transform: suspend (t: Preferences) -> Preferences,
        ): Preferences = transform(emptyPreferences())
      }

    val repository = SettingsRepository(failingDataStore)
    assertEquals(AppSettings(), repository.settings.first())
  }

  @Test
  fun timerRotationFromDegreesOrDefaultMapsAllValidAngles() {
    assertEquals(TimerRotation.DEG_0, TimerRotation.fromDegreesOrDefault(0))
    assertEquals(TimerRotation.DEG_90, TimerRotation.fromDegreesOrDefault(90))
    assertEquals(TimerRotation.DEG_180, TimerRotation.fromDegreesOrDefault(180))
    assertEquals(TimerRotation.DEG_270, TimerRotation.fromDegreesOrDefault(270))
    assertEquals(TimerRotation.DEG_0, TimerRotation.fromDegreesOrDefault(360))
  }
}
