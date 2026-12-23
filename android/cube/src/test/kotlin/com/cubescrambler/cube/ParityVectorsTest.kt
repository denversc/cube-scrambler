package com.cubescrambler.cube

import com.akuleshov7.ktoml.Toml
import io.kotest.assertions.withClue
import io.kotest.matchers.booleans.shouldBeTrue
import io.kotest.matchers.collections.shouldBeEmpty
import io.kotest.matchers.collections.shouldHaveSize
import io.kotest.matchers.ints.shouldBeGreaterThanOrEqual
import io.kotest.matchers.nulls.shouldNotBeNull
import io.kotest.matchers.shouldBe
import io.kotest.matchers.string.shouldNotBeBlank
import java.io.File
import kotlinx.serialization.Serializable
import kotlinx.serialization.decodeFromString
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
  withClue("Parity vectors file does not exist at ${file.canonicalPath}") {
    file.isFile.shouldBeTrue()
  }
  return Toml.decodeFromString<ParityVectorsDocument>(file.readText(Charsets.UTF_8)).vectors
}

@RunWith(Parameterized::class)
class ParityVectorsTest(private val vectorName: String, private val vector: ParityVector) {
  @Test
  fun matchesParityVector() {
    val parsedMoves =
      vector.moves.mapIndexed { index, token ->
        withClue("Vector '$vectorName': invalid move token '$token' at index $index") {
          Move.fromNotationOrNull(token).shouldNotBeNull()
        }
      }

    val actual = CubeState.solved().apply(parsedMoves)
    withClue("Vector '$vectorName': sticker mismatch for moves ${vector.moves}") {
      actual.toStickerCodes() shouldBe vector.stickers
    }

    withClue("Vector '$vectorName': fromStickerCodesOrNull did not match computed state") {
      CubeState.fromStickerCodesOrNull(vector.stickers) shouldBe actual
    }

    val sequential = parsedMoves.fold(CubeState.solved()) { state, move -> state.apply(move) }
    withClue("Vector '$vectorName': sequential apply(move) did not match apply(Iterable<Move>)") {
      sequential shouldBe actual
    }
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
    withClue("Expected at least 50 parity vectors, found ${vectors.size}") {
      vectors.size shouldBeGreaterThanOrEqual 50
    }

    vectors.forEachIndexed { index, vector ->
      withClue("Vector at index $index has an empty or blank name") {
        vector.name.shouldNotBeBlank()
      }
    }

    val duplicateNames = vectors.groupingBy { it.name }.eachCount().filterValues { it > 1 }.keys
    withClue("Duplicate parity vector names found: $duplicateNames") {
      duplicateNames.shouldBeEmpty()
    }
  }

  @Test
  fun coversSolvedBaselineAndAllThirtySixSingleMoves() {
    val vectors = loadParityVectors()
    withClue("Parity vectors must include a solved baseline vector with empty moves") {
      vectors.any { it.moves.isEmpty() }.shouldBeTrue()
    }

    val singleMoveNotations =
      vectors.filter { it.moves.size == 1 }.map { it.moves.single() }.toSet()
    val expectedNotations = Move.entries.map { it.notation }.toSet()
    withClue("Expected 36 distinct Move entries") { expectedNotations shouldHaveSize 36 }

    val missingNotations = expectedNotations - singleMoveNotations
    withClue("Missing 1-move parity vectors for notations: $missingNotations") {
      missingNotations.shouldBeEmpty()
    }
  }
}
