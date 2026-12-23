package com.cubescrambler.app

import android.content.ClipboardManager
import android.os.SystemClock
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.layout.findRootCoordinates
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.assertContentDescriptionEquals
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertIsEnabled
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.assertIsSelected
import androidx.compose.ui.test.assertTextEquals
import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.unit.dp
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.cubescrambler.app.data.AppSettings
import com.cubescrambler.app.data.TimerLayout
import com.cubescrambler.app.data.TimerRotation
import com.cubescrambler.app.data.TimerStartMode
import com.cubescrambler.app.ui.settings.SettingsTestTags
import com.cubescrambler.app.ui.timer.TimerTestTags
import io.kotest.matchers.comparables.shouldBeGreaterThanOrEqualTo
import io.kotest.matchers.comparables.shouldBeLessThanOrEqualTo
import io.kotest.matchers.nulls.shouldNotBeNull
import io.kotest.matchers.shouldBe
import io.kotest.matchers.shouldNotBe
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.runBlocking
import org.junit.After
import org.junit.Before
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class TimerUiTest {
  @get:Rule val composeTestRule = createAndroidComposeRule<MainActivity>()

  private val activity
    get() = composeTestRule.activity

  private val appContainer
    get() = (activity.application as CubeScramblerApplication).appContainer

  private val settingsRepository
    get() = appContainer.settingsRepository

  @Before
  fun setUp() {
    runBlocking {
      settingsRepository.resetToDefaults()
      settingsRepository.setLastScramble(null)
    }
    waitUntilCondition { appContainer.settings.value.hasDefaultTimerSettings() }
  }

  @After
  fun tearDown() {
    composeTestRule.mainClock.autoAdvance = true
    runBlocking {
      settingsRepository.resetToDefaults()
      settingsRepository.setLastScramble(null)
    }
  }

  @Test
  fun defaultTimerTabRendersIdlePadsAndChrome() {
    openTimerTab()

    composeTestRule
      .onNodeWithTag(TimerTestTags.DIGITS)
      .assertIsDisplayed()
      .assertTextEquals("0.000")
    composeTestRule
      .onNodeWithTag(TimerTestTags.LEDS)
      .assertIsDisplayed()
      .assertContentDescriptionEquals(activity.getString(R.string.timer_leds_cd))
      .assertTimerStatus(activity.getString(R.string.timer_status_idle))
    composeTestRule.onNodeWithTag(TimerTestTags.LED_HOLDING).assertIsDisplayed()
    composeTestRule.onNodeWithTag(TimerTestTags.LED_ARMED).assertIsDisplayed()
    composeTestRule.onNodeWithTag(TimerTestTags.LED_RUNNING).assertIsDisplayed()
    composeTestRule.onNodeWithTag(TimerTestTags.LEFT_PAD).assertIsDisplayed()
    composeTestRule.onNodeWithTag(TimerTestTags.RIGHT_PAD).assertIsDisplayed()
    composeTestRule.onNodeWithTag(FULLSCREEN_BUTTON_TAG).assertIsDisplayed().assertIsEnabled()
    composeTestRule.onNodeWithTag(TimerTestTags.COPY_BUTTON).assertDoesNotExist()
  }

  @Test
  fun timerSettingsEndToEndPersistAndResetUndo() {
    val holdPrefix = SettingsTestTags.TIMER_HOLD_TIME_PREFIX
    val settingsCd = activity.getString(R.string.settings)
    val undoLabel = activity.getString(R.string.settings_reset_snackbar_undo)

    composeTestRule.onNodeWithContentDescription(settingsCd).performClick()
    composeTestRule
      .onNodeWithText(activity.getString(R.string.settings_section_timer))
      .performScrollTo()
      .assertIsDisplayed()

    composeTestRule.onNodeWithTag("${holdPrefix}_value").performScrollTo().assertTextEquals("0.8s")
    composeTestRule.onNodeWithTag("${holdPrefix}_decrease").performScrollTo().assertIsEnabled()
    composeTestRule.onNodeWithTag("${holdPrefix}_increase").performScrollTo().assertIsEnabled()
    composeTestRule.onNodeWithTag("${holdPrefix}_preset_300").performScrollTo().assertIsEnabled()
    composeTestRule.onNodeWithTag("${holdPrefix}_reset").performScrollTo().assertIsNotEnabled()

    // Switch to Instant: Hold Time controls disable and helper text appears.
    composeTestRule
      .onNodeWithTag(SettingsTestTags.TIMER_START_MODE_INSTANT)
      .performScrollTo()
      .performClick()
    waitUntilNode {
      composeTestRule.onNodeWithTag(SettingsTestTags.TIMER_START_MODE_INSTANT).assertIsSelected()
    }
    composeTestRule.onNodeWithTag("${holdPrefix}_helper").performScrollTo().assertIsDisplayed()
    composeTestRule.onNodeWithTag("${holdPrefix}_decrease").performScrollTo().assertIsNotEnabled()
    composeTestRule.onNodeWithTag("${holdPrefix}_increase").performScrollTo().assertIsNotEnabled()
    composeTestRule.onNodeWithTag("${holdPrefix}_reset").performScrollTo().assertIsNotEnabled()
    composeTestRule.onNodeWithTag("${holdPrefix}_preset_300").performScrollTo().assertIsNotEnabled()

    // Switch back to Hold: Hold Time controls re-enable.
    composeTestRule
      .onNodeWithTag(SettingsTestTags.TIMER_START_MODE_HOLD)
      .performScrollTo()
      .performClick()
    waitUntilNode {
      composeTestRule.onNodeWithTag(SettingsTestTags.TIMER_START_MODE_HOLD).assertIsSelected()
    }
    composeTestRule.onNodeWithTag("${holdPrefix}_decrease").performScrollTo().assertIsEnabled()
    composeTestRule.onNodeWithTag("${holdPrefix}_increase").performScrollTo().assertIsEnabled()
    composeTestRule.onNodeWithTag("${holdPrefix}_preset_300").performScrollTo().assertIsEnabled()

    // Select 0.3s preset chip, then step up to 0.4s.
    composeTestRule.onNodeWithTag("${holdPrefix}_preset_300").performScrollTo().performClick()
    waitUntilNode { composeTestRule.onNodeWithTag("${holdPrefix}_value").assertTextEquals("0.3s") }
    composeTestRule.onNodeWithTag("${holdPrefix}_increase").performScrollTo().performClick()
    waitUntilNode { composeTestRule.onNodeWithTag("${holdPrefix}_value").assertTextEquals("0.4s") }

    // Layout -> Minimal, Rotation -> 90°, Decimals -> 2.
    composeTestRule
      .onNodeWithTag(SettingsTestTags.TIMER_LAYOUT_MINIMAL)
      .performScrollTo()
      .performClick()
    composeTestRule
      .onNodeWithTag(SettingsTestTags.TIMER_ROTATION_90)
      .performScrollTo()
      .performClick()
    composeTestRule
      .onNodeWithTag(SettingsTestTags.timerDecimalsTag(2))
      .performScrollTo()
      .performClick()

    // Toggle Hide While Running, Keep Screen On, and Haptics.
    composeTestRule
      .onNodeWithTag(SettingsTestTags.TIMER_HIDE_WHILE_RUNNING)
      .performScrollTo()
      .performClick()
    composeTestRule
      .onNodeWithTag(SettingsTestTags.TIMER_KEEP_SCREEN_ON)
      .performScrollTo()
      .performClick()
    composeTestRule
      .onNodeWithTag(SettingsTestTags.TIMER_HAPTICS_ENABLED)
      .performScrollTo()
      .performClick()

    // Verify DataStore persistence.
    composeTestRule.waitUntil(timeoutMillis = TIMEOUT_MILLIS) {
      val saved = runBlocking { settingsRepository.settings.first() }
      saved.timerStartMode == TimerStartMode.HOLD &&
        saved.timerHoldTimeMillis == 400 &&
        saved.timerLayout == TimerLayout.MINIMAL &&
        saved.timerRotation == TimerRotation.DEG_90 &&
        saved.timerDecimals == 2 &&
        saved.timerHideWhileRunning &&
        !saved.timerKeepScreenOn &&
        !saved.timerHapticsEnabled
    }

    // Reset to Defaults restores defaults in DataStore.
    composeTestRule
      .onNodeWithTag(SettingsTestTags.RESET_DEFAULTS_BUTTON)
      .performScrollTo()
      .performClick()
    composeTestRule.waitUntil(timeoutMillis = TIMEOUT_MILLIS) {
      runBlocking { settingsRepository.settings.first() }.hasDefaultTimerSettings()
    }

    // Undo restores all customized Timer settings.
    waitUntilNode { composeTestRule.onNodeWithText(undoLabel).assertIsDisplayed() }
    composeTestRule.onNodeWithText(undoLabel).performClick()
    composeTestRule.waitUntil(timeoutMillis = TIMEOUT_MILLIS) {
      val restored = runBlocking { settingsRepository.settings.first() }
      restored.timerStartMode == TimerStartMode.HOLD &&
        restored.timerHoldTimeMillis == 400 &&
        restored.timerLayout == TimerLayout.MINIMAL &&
        restored.timerRotation == TimerRotation.DEG_90 &&
        restored.timerDecimals == 2 &&
        restored.timerHideWhileRunning &&
        !restored.timerKeepScreenOn &&
        !restored.timerHapticsEnabled
    }
  }

  @Test
  fun instantMinimalSolveFlowAndCopyButtonDoesNotRestartTimer() {
    val clipboardManager = activity.getSystemService(ClipboardManager::class.java).shouldNotBeNull()
    val settingsCd = activity.getString(R.string.settings)
    val runningCd = activity.getString(R.string.timer_status_running)
    val stoppedCd = activity.getString(R.string.timer_status_stopped)
    val copiedCd = activity.getString(R.string.timer_copied_cd)

    runBlocking {
      settingsRepository.setTimerStartMode(TimerStartMode.INSTANT)
      settingsRepository.setTimerLayout(TimerLayout.MINIMAL)
    }
    waitUntilCondition {
      val current = appContainer.settings.value
      current.timerStartMode == TimerStartMode.INSTANT && current.timerLayout == TimerLayout.MINIMAL
    }
    try {
      openTimerTab()
      waitUntilNode {
        composeTestRule.onNodeWithTag(TimerTestTags.MINIMAL_SURFACE).assertIsDisplayed()
      }

      // Pause auto-advance while the timer runs so continuous withFrameNanos ticks do not stall
      // idling checks.
      composeTestRule.mainClock.autoAdvance = false

      composeTestRule.onNodeWithTag(TimerTestTags.MINIMAL_SURFACE).performTouchInput {
        val tapPoint = Offset(width * 0.2f, height * 0.2f)
        down(tapPoint)
        up()
      }

      waitUntilNode {
        composeTestRule.onNodeWithTag(TimerTestTags.LEDS).assertTimerStatus(runningCd)
      }
      waitUntilNode {
        composeTestRule.onNodeWithTag(FULLSCREEN_BUTTON_TAG).assertIsNotEnabled()
        composeTestRule.onNodeWithContentDescription(settingsCd).assertIsNotEnabled()
      }

      SystemClock.sleep(150L)
      composeTestRule.mainClock.advanceTimeByFrame()

      composeTestRule.onNodeWithTag(TimerTestTags.MINIMAL_SURFACE).performTouchInput {
        val tapPoint = Offset(width * 0.2f, height * 0.2f)
        down(tapPoint)
        up()
      }

      waitUntilNode {
        composeTestRule.onNodeWithTag(TimerTestTags.LEDS).assertTimerStatus(stoppedCd)
        composeTestRule.onNodeWithTag(TimerTestTags.COPY_BUTTON).assertIsDisplayed()
      }

      composeTestRule.mainClock.autoAdvance = true

      val stoppedTime = readDigitsText()
      stoppedTime shouldNotBe "0.000"
      waitUntilNode { composeTestRule.onNodeWithTag(FULLSCREEN_BUTTON_TAG).assertIsEnabled() }

      // Wait past the 300ms post-stop cooldown before clicking Copy to verify touch isolation.
      SystemClock.sleep(350L)
      composeTestRule.onNodeWithTag(TimerTestTags.COPY_BUTTON).performClick()
      waitUntilNode {
        composeTestRule
          .onNodeWithTag(TimerTestTags.COPY_BUTTON)
          .assertContentDescriptionEquals(copiedCd)
      }

      // Verify timer stays Stopped with the exact same displayed time (did not restart).
      composeTestRule.waitForIdle()
      composeTestRule.onNodeWithTag(TimerTestTags.LEDS).assertTimerStatus(stoppedCd)
      readDigitsText() shouldBe stoppedTime
      readClipboardText(clipboardManager) shouldBe stoppedTime
    } finally {
      composeTestRule.mainClock.autoAdvance = true
      composeTestRule.runOnUiThread { clipboardManager.clearPrimaryClip() }
    }
  }

  @Test
  fun twoHandMultiTouchPadsSolveFlow() {
    val armedCd = activity.getString(R.string.timer_status_armed)
    val runningCd = activity.getString(R.string.timer_status_running)
    val stoppedCd = activity.getString(R.string.timer_status_stopped)

    runBlocking { settingsRepository.setTimerHoldTimeMillis(0) }
    waitUntilCondition { appContainer.settings.value.timerHoldTimeMillis == 0 }

    openTimerTab()
    waitUntilNode {
      composeTestRule.onNodeWithTag(TimerTestTags.LEFT_PAD).assertIsDisplayed()
      composeTestRule.onNodeWithTag(TimerTestTags.RIGHT_PAD).assertIsDisplayed()
    }

    val rootBounds =
      composeTestRule.onNodeWithTag(TimerTestTags.ROOT).fetchSemanticsNode().boundsInRoot
    val leftCenter =
      composeTestRule
        .onNodeWithTag(TimerTestTags.LEFT_PAD)
        .fetchSemanticsNode()
        .boundsInRoot
        .center - rootBounds.topLeft
    val rightCenter =
      composeTestRule
        .onNodeWithTag(TimerTestTags.RIGHT_PAD)
        .fetchSemanticsNode()
        .boundsInRoot
        .center - rootBounds.topLeft

    composeTestRule.mainClock.autoAdvance = false
    try {
      // Place two simultaneous fingers on Left & Right pads -> Armed immediately (0.0s hold).
      composeTestRule.onNodeWithTag(TimerTestTags.ROOT).performTouchInput {
        down(0, leftCenter)
        down(1, rightCenter)
      }
      waitUntilNode {
        composeTestRule.onNodeWithTag(TimerTestTags.LEDS).assertTimerStatus(armedCd)
      }

      // Lift one finger -> Running.
      composeTestRule.onNodeWithTag(TimerTestTags.ROOT).performTouchInput { up(0) }
      waitUntilNode {
        composeTestRule.onNodeWithTag(TimerTestTags.LEDS).assertTimerStatus(runningCd)
      }
      composeTestRule.onNodeWithTag(TimerTestTags.ROOT).performTouchInput { up(1) }

      SystemClock.sleep(150L)
      composeTestRule.mainClock.advanceTimeByFrame()

      // Slam both pads -> Stopped with Copy button visible.
      composeTestRule.onNodeWithTag(TimerTestTags.ROOT).performTouchInput {
        down(0, leftCenter)
        down(1, rightCenter)
      }
      waitUntilNode {
        composeTestRule.onNodeWithTag(TimerTestTags.LEDS).assertTimerStatus(stoppedCd)
        composeTestRule.onNodeWithTag(TimerTestTags.COPY_BUTTON).assertIsDisplayed()
      }
      composeTestRule.onNodeWithTag(TimerTestTags.ROOT).performTouchInput {
        up(0)
        up(1)
      }
    } finally {
      composeTestRule.mainClock.autoAdvance = true
    }

    composeTestRule.waitForIdle()
    composeTestRule.onNodeWithTag(TimerTestTags.COPY_BUTTON).assertIsDisplayed()
    readDigitsText() shouldNotBe "0.000"
  }

  @Test
  fun fullscreenToggleHidesAndRestoresAppBars() {
    val scramblerTab = activity.getString(R.string.nav_scrambler)
    val settingsCd = activity.getString(R.string.settings)

    openTimerTab()
    composeTestRule.onNodeWithTag(FULLSCREEN_BUTTON_TAG).assertIsDisplayed()
    composeTestRule.onNodeWithContentDescription(settingsCd).assertIsDisplayed()
    composeTestRule.onNode(hasText(scramblerTab) and hasClickAction()).assertIsDisplayed()
    composeTestRule.onNodeWithTag(TimerTestTags.EXIT_FULLSCREEN_BUTTON).assertDoesNotExist()

    composeTestRule.onNodeWithTag(FULLSCREEN_BUTTON_TAG).performClick()
    waitUntilNode {
      composeTestRule.onNodeWithTag(TimerTestTags.EXIT_FULLSCREEN_BUTTON).assertIsDisplayed()
      composeTestRule.onNodeWithTag(FULLSCREEN_BUTTON_TAG).assertDoesNotExist()
      composeTestRule.onNodeWithContentDescription(settingsCd).assertDoesNotExist()
      composeTestRule.onNode(hasText(scramblerTab) and hasClickAction()).assertDoesNotExist()
    }

    composeTestRule.onNodeWithTag(TimerTestTags.EXIT_FULLSCREEN_BUTTON).performClick()
    waitUntilNode {
      composeTestRule.onNodeWithTag(FULLSCREEN_BUTTON_TAG).assertIsDisplayed()
      composeTestRule.onNodeWithContentDescription(settingsCd).assertIsDisplayed()
      composeTestRule.onNode(hasText(scramblerTab) and hasClickAction()).assertIsDisplayed()
      composeTestRule.onNodeWithTag(TimerTestTags.EXIT_FULLSCREEN_BUTTON).assertDoesNotExist()
    }
  }

  @Test
  fun fullscreenSurvivesRecreationAndOmitsExitButtonWhileRunning() {
    val runningCd = activity.getString(R.string.timer_status_running)
    val stoppedCd = activity.getString(R.string.timer_status_stopped)

    runBlocking {
      settingsRepository.setTimerStartMode(TimerStartMode.INSTANT)
      settingsRepository.setTimerLayout(TimerLayout.MINIMAL)
    }
    waitUntilCondition {
      val current = appContainer.settings.value
      current.timerStartMode == TimerStartMode.INSTANT && current.timerLayout == TimerLayout.MINIMAL
    }

    openTimerTab()
    composeTestRule.onNodeWithTag(FULLSCREEN_BUTTON_TAG).performClick()
    waitUntilNode {
      composeTestRule.onNodeWithTag(TimerTestTags.EXIT_FULLSCREEN_BUTTON).assertIsDisplayed()
    }

    // While running in fullscreen, Exit Fullscreen button is omitted from composition.
    composeTestRule.mainClock.autoAdvance = false
    try {
      composeTestRule.onNodeWithTag(TimerTestTags.MINIMAL_SURFACE).performTouchInput {
        val tapPoint = Offset(width * 0.2f, height * 0.2f)
        down(tapPoint)
        up()
      }
      waitUntilNode {
        composeTestRule.onNodeWithTag(TimerTestTags.LEDS).assertTimerStatus(runningCd)
        composeTestRule.onNodeWithTag(TimerTestTags.EXIT_FULLSCREEN_BUTTON).assertDoesNotExist()
      }

      composeTestRule.onNodeWithTag(TimerTestTags.MINIMAL_SURFACE).performTouchInput {
        val tapPoint = Offset(width * 0.2f, height * 0.2f)
        down(tapPoint)
        up()
      }
      waitUntilNode {
        composeTestRule.onNodeWithTag(TimerTestTags.LEDS).assertTimerStatus(stoppedCd)
        composeTestRule.onNodeWithTag(TimerTestTags.EXIT_FULLSCREEN_BUTTON).assertIsDisplayed()
      }
    } finally {
      composeTestRule.mainClock.autoAdvance = true
    }

    // Recreate activity and confirm fullscreen state is preserved, then exit cleanly.
    composeTestRule.activityRule.scenario.recreate()
    waitUntilNode {
      composeTestRule.onNodeWithTag(TimerTestTags.ROOT).assertIsDisplayed()
      composeTestRule.onNodeWithTag(TimerTestTags.EXIT_FULLSCREEN_BUTTON).assertIsDisplayed()
      composeTestRule.onNodeWithTag(FULLSCREEN_BUTTON_TAG).assertDoesNotExist()
    }

    composeTestRule.onNodeWithTag(TimerTestTags.EXIT_FULLSCREEN_BUTTON).performClick()
    waitUntilNode {
      composeTestRule.onNodeWithTag(FULLSCREEN_BUTTON_TAG).assertIsDisplayed()
      composeTestRule.onNodeWithTag(TimerTestTags.EXIT_FULLSCREEN_BUTTON).assertDoesNotExist()
    }
  }

  @Test
  fun softwareRotation90RendersPadsAndDigitsInsideScreenBounds() {
    runBlocking { settingsRepository.setTimerRotation(TimerRotation.DEG_90) }
    waitUntilCondition { appContainer.settings.value.timerRotation == TimerRotation.DEG_90 }

    openTimerTab()
    val tolerancePx = with(composeTestRule.density) { BOUNDS_TOLERANCE.toPx() }
    waitUntilNode {
      val leftBounds = unclippedRotatedBoundsInRoot(TimerTestTags.LEFT_PAD)
      val rightBounds = unclippedRotatedBoundsInRoot(TimerTestTags.RIGHT_PAD)
      // At 90° clockwise rotation, the wide deck rotates so LEFT sits above RIGHT.
      leftBounds.bottom shouldBeLessThanOrEqualTo rightBounds.top + tolerancePx
    }

    val rootBounds = unclippedRotatedBoundsInRoot(TimerTestTags.ROOT)
    val leftBounds = unclippedRotatedBoundsInRoot(TimerTestTags.LEFT_PAD)
    val rightBounds = unclippedRotatedBoundsInRoot(TimerTestTags.RIGHT_PAD)
    val digitsBounds = unclippedRotatedBoundsInRoot(TimerTestTags.DIGITS)

    leftBounds.assertContainedIn(rootBounds, tolerancePx)
    rightBounds.assertContainedIn(rootBounds, tolerancePx)
    digitsBounds.assertContainedIn(rootBounds, tolerancePx)
  }

  private fun openTimerTab() {
    val timerTab = activity.getString(R.string.nav_timer)
    composeTestRule.onNode(hasText(timerTab) and hasClickAction()).performClick()
    waitUntilNode {
      composeTestRule.onNodeWithTag(TimerTestTags.ROOT).assertIsDisplayed()
      composeTestRule.onNodeWithTag(TimerTestTags.DIGITS).assertIsDisplayed()
    }
  }

  private fun SemanticsNodeInteraction.assertTimerStatus(status: String): SemanticsNodeInteraction =
    assert(SemanticsMatcher.expectValue(SemanticsProperties.StateDescription, status))

  private fun readDigitsText(): String =
    composeTestRule
      .onNodeWithTag(TimerTestTags.DIGITS)
      .fetchSemanticsNode()
      .config[SemanticsProperties.Text]
      .joinToString(separator = "") { it.text }

  private fun readClipboardText(clipboardManager: ClipboardManager): String? =
    composeTestRule.runOnUiThread {
      clipboardManager.primaryClip?.takeIf { it.itemCount > 0 }?.getItemAt(0)?.text?.toString()
    }

  private fun waitUntilNode(assertion: () -> Unit) {
    waitUntilCondition {
      runCatching {
          assertion()
          true
        }
        .getOrDefault(false)
    }
  }

  private fun waitUntilCondition(predicate: () -> Boolean) {
    if (composeTestRule.mainClock.autoAdvance) {
      composeTestRule.waitUntil(timeoutMillis = TIMEOUT_MILLIS, condition = predicate)
    } else {
      val deadline = SystemClock.uptimeMillis() + TIMEOUT_MILLIS
      while (!predicate()) {
        if (SystemClock.uptimeMillis() >= deadline) {
          throw AssertionError("Condition not met within ${TIMEOUT_MILLIS}ms")
        }
        composeTestRule.mainClock.advanceTimeByFrame()
        SystemClock.sleep(16L)
      }
    }
  }

  private fun unclippedRotatedBoundsInRoot(testTag: String): Rect {
    val coordinates =
      composeTestRule.onNodeWithTag(testTag).fetchSemanticsNode().layoutInfo.coordinates
    return coordinates.findRootCoordinates().localBoundingBoxOf(coordinates, clipBounds = false)
  }

  private fun Rect.assertContainedIn(container: Rect, tolerancePx: Float) {
    left shouldBeGreaterThanOrEqualTo container.left - tolerancePx
    top shouldBeGreaterThanOrEqualTo container.top - tolerancePx
    right shouldBeLessThanOrEqualTo container.right + tolerancePx
    bottom shouldBeLessThanOrEqualTo container.bottom + tolerancePx
  }

  private fun AppSettings.hasDefaultTimerSettings(): Boolean =
    timerStartMode == TimerStartMode.HOLD &&
      timerHoldTimeMillis == AppSettings.DEFAULT_TIMER_HOLD_TIME_MILLIS &&
      timerLayout == TimerLayout.PADS &&
      timerRotation == TimerRotation.DEG_0 &&
      timerDecimals == AppSettings.DEFAULT_TIMER_DECIMALS &&
      !timerHideWhileRunning &&
      timerKeepScreenOn &&
      timerHapticsEnabled

  private companion object {
    const val FULLSCREEN_BUTTON_TAG = "timer_fullscreen_button"
    const val TIMEOUT_MILLIS = 5_000L
    val BOUNDS_TOLERANCE = 1.dp
  }
}
