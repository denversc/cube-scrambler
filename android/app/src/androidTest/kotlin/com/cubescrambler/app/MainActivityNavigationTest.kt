package com.cubescrambler.app

import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.test.ext.junit.runners.AndroidJUnit4
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class MainActivityNavigationTest {
    @get:Rule
    val composeTestRule = createAndroidComposeRule<MainActivity>()

    @Test
    fun launchesOnScramblerAndSwitchesTabs() {
        val activity = composeTestRule.activity
        val scramblerTab = activity.getString(R.string.nav_scrambler)
        val algorithmsTab = activity.getString(R.string.nav_algorithms)
        val timerTab = activity.getString(R.string.nav_timer)

        composeTestRule
            .onNodeWithText(activity.getString(R.string.scrambler_placeholder_subtitle))
            .assertIsDisplayed()

        composeTestRule
            .onNode(hasText(algorithmsTab) and hasClickAction())
            .performClick()
        composeTestRule
            .onNodeWithText(activity.getString(R.string.algorithms_placeholder_subtitle))
            .assertIsDisplayed()

        composeTestRule
            .onNode(hasText(timerTab) and hasClickAction())
            .performClick()
        composeTestRule
            .onNodeWithText(activity.getString(R.string.timer_placeholder_subtitle))
            .assertIsDisplayed()

        composeTestRule
            .onNode(hasText(scramblerTab) and hasClickAction())
            .performClick()
        composeTestRule
            .onNodeWithText(activity.getString(R.string.scrambler_placeholder_subtitle))
            .assertIsDisplayed()
    }
}
