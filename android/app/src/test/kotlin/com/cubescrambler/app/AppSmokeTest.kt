package com.cubescrambler.app

import com.cubescrambler.app.ui.theme.CubeStickerColors
import com.cubescrambler.cube.CubeModule
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class AppSmokeTest {
    @Test
    fun appMetadataAndDestinationsAreConfigured() {
        assertEquals("com.cubescrambler.app", BuildConfig.APPLICATION_ID)
        assertTrue(BuildConfig.VERSION_NAME.isNotBlank())
        assertTrue(BuildConfig.VERSION_CODE > 0)
        assertEquals("cube", CubeModule.MODULE_NAME)
        assertEquals(
            listOf("scrambler", "algorithms", "timer"),
            AppDestination.entries.map { it.route },
        )
    }

    @Test
    fun cubeStickerPaletteContainsSixDistinctColors() {
        val colors =
            setOf(
                CubeStickerColors.White,
                CubeStickerColors.Yellow,
                CubeStickerColors.Green,
                CubeStickerColors.Blue,
                CubeStickerColors.Red,
                CubeStickerColors.Orange,
            )
        assertEquals(6, colors.size)
    }
}
