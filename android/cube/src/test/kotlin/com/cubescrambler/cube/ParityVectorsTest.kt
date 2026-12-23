package com.cubescrambler.cube

import com.akuleshov7.ktoml.Toml
import java.io.File
import kotlinx.serialization.Serializable
import kotlinx.serialization.decodeFromString
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.junit.runners.Parameterized
import org.junit.runners.Parameterized.Parameters

private const val PARITY_VECTORS_RELATIVE_PATH = "../../test-vectors/cube_parity.toml"

@Serializable private data class ParityVectorsDocument(val vectors: List<ParityVector>)

@Serializable
data class ParityVector(val name: String, val moves: List<String>, val stickers: String)

private fun loadParityVectors(): List<ParityVector> {
  val file = File(PARITY_VECTORS_RELATIVE_PATH)
  assertTrue("Parity vectors file does not exist at ${file.canonicalPath}", file.isFile)
  return Toml.decodeFromString<ParityVectorsDocument>(file.readText(Charsets.UTF_8)).vectors
}

@RunWith(Parameterized::class)
class ParityVectorsTest(private val vectorName: String, private val vector: ParityVector) {
  @Test
  fun matchesParityVector() {
    val parsedMoves =
      vector.moves.mapIndexed { index, token ->
        val move = Move.fromNotationOrNull(token)
        assertNotNull("Vector '$vectorName': invalid move token '$token' at index $index", move)
        move!!
      }

    val actual = CubeState.solved().apply(parsedMoves)
    assertEquals(
      "Vector '$vectorName': sticker mismatch for moves ${vector.moves}",
      vector.stickers,
      actual.toStickerCodes(),
    )

    assertEquals(
      "Vector '$vectorName': fromStickerCodesOrNull did not match computed state",
      actual,
      CubeState.fromStickerCodesOrNull(vector.stickers),
    )

    val sequential = parsedMoves.fold(CubeState.solved()) { state, move -> state.apply(move) }
    assertEquals(
      "Vector '$vectorName': sequential apply(move) did not match apply(Iterable<Move>)",
      actual,
      sequential,
    )
  }

  companion object {
    @JvmStatic
    @Parameters(name = "{0}")
    fun data(): List<Array<Any>> = loadParityVectors().map { arrayOf(it.name, it) }
  }
}

class ParityVectorsCoverageTest {
  @Test
  fun containsAtLeastFiftyVectorsWithUniqueNonEmptyNames() {
    val vectors = loadParityVectors()
    assertTrue("Expected at least 50 parity vectors, found ${vectors.size}", vectors.size >= 50)

    vectors.forEachIndexed { index, vector ->
      assertTrue("Vector at index $index has an empty or blank name", vector.name.isNotBlank())
    }

    val duplicateNames = vectors.groupingBy { it.name }.eachCount().filterValues { it > 1 }.keys
    assertTrue("Duplicate parity vector names found: $duplicateNames", duplicateNames.isEmpty())
  }

  @Test
  fun coversSolvedBaselineAndAllThirtySixSingleMoves() {
    val vectors = loadParityVectors()
    assertTrue(
      "Parity vectors must include a solved baseline vector with empty moves",
      vectors.any { it.moves.isEmpty() },
    )

    val singleMoveNotations =
      vectors.filter { it.moves.size == 1 }.map { it.moves.single() }.toSet()
    val expectedNotations = Move.entries.map { it.notation }.toSet()
    assertEquals("Expected 36 distinct Move entries", 36, expectedNotations.size)

    val missingNotations = expectedNotations - singleMoveNotations
    assertTrue(
      "Missing 1-move parity vectors for notations: $missingNotations",
      missingNotations.isEmpty(),
    )
  }
}
