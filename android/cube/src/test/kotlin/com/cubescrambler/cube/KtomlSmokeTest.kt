package com.cubescrambler.cube

import com.akuleshov7.ktoml.Toml
import kotlinx.serialization.Serializable
import kotlinx.serialization.decodeFromString
import org.junit.Assert.assertEquals
import org.junit.Test

class KtomlSmokeTest {
    @Serializable
    private data class SampleFixture(
        val name: String,
        val moves: List<String>,
        val expectedLength: Int,
    )

    @Test
    fun parsesSimpleTomlFixture() {
        val toml =
            """
            name = "sexy-move"
            moves = ["R", "U", "R'", "U'"]
            expectedLength = 4
            """.trimIndent()

        val parsed = Toml.decodeFromString<SampleFixture>(toml)

        assertEquals("sexy-move", parsed.name)
        assertEquals(listOf("R", "U", "R'", "U'"), parsed.moves)
        assertEquals(4, parsed.expectedLength)
    }
}
