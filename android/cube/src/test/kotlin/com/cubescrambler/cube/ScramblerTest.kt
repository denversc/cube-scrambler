package com.cubescrambler.cube

import kotlin.random.Random
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class ScramblerTest {
  @Test
  fun defaultScrambleHasTwentyFiveOuterFaceMoves() {
    assertEquals(25, DEFAULT_SCRAMBLE_LENGTH)
    val moves = generateScramble(random = Random(1234))
    assertEquals(25, moves.size)
    assertTrue(moves.all { it in Move.OUTER_FACE_MOVES })
  }

  @Test
  fun zeroMoveCountReturnsEmptyList() {
    assertEquals(emptyList<Move>(), generateScramble(moveCount = 0))
    assertEquals(emptyList<Move>(), generateScramble(moveCount = 0, candidateMoves = emptyList()))

    val scrambled = generateScrambledCube(moveCount = 0)
    assertEquals(emptyList<Move>(), scrambled.moves)
    assertEquals(CubeState.solved(), scrambled.cube)
  }

  @Test
  fun deterministicWithSeededRandom() {
    val first = generateScramble(random = Random(98765))
    val second = generateScramble(random = Random(98765))
    val different = generateScramble(random = Random(54321))
    assertEquals(first, second)
    assertNotEquals(first, different)
  }

  @Test
  fun generateScrambledCubeMatchesApplyingMovesToSolved() {
    val result = generateScrambledCube(moveCount = 30, random = Random(777))
    assertEquals(30, result.moves.size)
    assertEquals(CubeState.solved().apply(result.moves), result.cube)
  }

  @Test
  fun axisPruningInvariantHoldsAcrossTwoThousandScrambles() {
    val random = Random(2026)
    repeat(2_000) {
      val moves = generateScramble(random = random)
      assertAxisPruningInvariant(moves)
    }

    // Also verify with all 36 moves (outer faces, slices, and rotations).
    repeat(500) {
      val moves = generateScramble(candidateMoves = Move.entries, random = random)
      assertAxisPruningInvariant(moves)
    }
  }

  @Test
  fun oppositeFaceSameAxisAllowsTwoMovesButNotThree() {
    val xAxisOnly = listOf(Move.R, Move.L)
    val twoMoves = generateScramble(moveCount = 2, candidateMoves = xAxisOnly, random = Random(1))
    assertEquals(2, twoMoves.size)
    assertNotEquals(twoMoves[0].family, twoMoves[1].family)

    assertThrowsIllegalArgument {
      generateScramble(moveCount = 3, candidateMoves = xAxisOnly, random = Random(1))
    }
  }

  @Test
  fun invalidArgumentsThrowIllegalArgumentException() {
    assertThrowsIllegalArgument { generateScramble(moveCount = -1) }
    assertThrowsIllegalArgument { generateScramble(moveCount = 1, candidateMoves = emptyList()) }
    assertThrowsIllegalArgument {
      generateScramble(moveCount = 2, candidateMoves = listOf(Move.R, Move.R_PRIME, Move.R2))
    }
  }

  private fun assertAxisPruningInvariant(moves: List<Move>) {
    var currentAxis: MoveAxis? = null
    val seenFamiliesOnAxis = mutableSetOf<MoveFamily>()
    for (move in moves) {
      val axis = move.family.axis
      if (axis != currentAxis) {
        currentAxis = axis
        seenFamiliesOnAxis.clear()
      }
      assertFalse(
        "Redundant family ${move.family} on axis $axis in ${Move.formatMoves(moves)}",
        move.family in seenFamiliesOnAxis,
      )
      seenFamiliesOnAxis.add(move.family)
    }
  }

  private fun assertThrowsIllegalArgument(block: () -> Unit) {
    try {
      block()
    } catch (_: IllegalArgumentException) {
      return
    }
    throw AssertionError("Expected IllegalArgumentException")
  }
}
