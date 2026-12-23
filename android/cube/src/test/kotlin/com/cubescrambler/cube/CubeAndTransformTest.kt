package com.cubescrambler.cube

import kotlin.random.Random
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertSame
import org.junit.Assert.assertTrue
import org.junit.Test

class CubeAndTransformTest {
  @Test
  fun solvedStateMatchesCanonicalLayout() {
    val solved = CubeState.solved()
    assertTrue(solved.isSolved())
    assertEquals(
      "GGGGGGGGGBBBBBBBBBRRRRRRRRROOOOOOOOOWWWWWWWWWYYYYYYYYY",
      solved.toStickerCodes(),
    )

    for (face in Face.entries) {
      val stickers = solved.face(face)
      assertEquals(CubeState.FACE_STICKER_COUNT, stickers.size)
      assertTrue(stickers.all { it == face.solvedColor })
      for (pos in 0 until CubeState.FACE_STICKER_COUNT) {
        assertEquals(face.solvedColor, solved.get(face, pos))
        assertEquals(face.solvedColor, solved[face.startIndex + pos])
      }
    }
  }

  @Test
  fun facePositionBoundsAreValidated() {
    val solved = CubeState.solved()
    assertThrowsIllegalArgument { solved.get(Face.FRONT, -1) }
    assertThrowsIllegalArgument { solved.get(Face.FRONT, 9) }
    assertThrowsIllegalArgument { solved.get(Face.DOWN, 100) }
  }

  @Test
  fun immutabilityAndStructuralEquality() {
    val solved = CubeState.solved()
    val afterR = solved.apply(Move.R)
    assertTrue(solved.isSolved())
    assertFalse(afterR.isSolved())
    assertNotEquals(solved, afterR)

    val afterSequence = solved.apply(listOf(Move.R, Move.R_PRIME))
    assertEquals(solved, afterSequence)
    assertEquals(solved.hashCode(), afterSequence.hashCode())
    assertEquals("CubeState(${solved.toStickerCodes()})", afterSequence.toString())

    assertSame(solved, solved.apply(emptyList()))
    assertSame(afterR, afterR.apply(emptyList()))

    // Single-pass Iterable behaves identically to chained apply(move) calls.
    val sequence = listOf(Move.R, Move.U, Move.R_PRIME, Move.U_PRIME)
    var consumed = false
    val singlePass = Iterable {
      check(!consumed) { "Iterable should only be traversed once" }
      consumed = true
      sequence.iterator()
    }
    val chained = sequence.fold(solved) { acc, move -> acc.apply(move) }
    assertEquals(chained, solved.apply(singlePass))
  }

  @Test
  fun colorAndStickerCodeParsing() {
    assertEquals(CubeColor.BLUE, CubeColor.fromCodeOrNull('B'))
    assertEquals(CubeColor.GREEN, CubeColor.fromCodeOrNull('G'))
    assertEquals(CubeColor.ORANGE, CubeColor.fromCodeOrNull('O'))
    assertEquals(CubeColor.RED, CubeColor.fromCodeOrNull('R'))
    assertEquals(CubeColor.WHITE, CubeColor.fromCodeOrNull('W'))
    assertEquals(CubeColor.YELLOW, CubeColor.fromCodeOrNull('Y'))
    assertNull(CubeColor.fromCodeOrNull('g'))
    assertNull(CubeColor.fromCodeOrNull('X'))
    assertNull(CubeColor.fromCodeOrNull(' '))

    val scrambled = CubeState.solved().apply(Move.parseMovesOrNull("R U2 F' D L2 B")!!)
    val encoded = scrambled.toStickerCodes()
    assertEquals(CubeState.STICKER_COUNT, encoded.length)
    assertEquals(scrambled, CubeState.fromStickerCodesOrNull(encoded))

    assertNull(CubeState.fromStickerCodesOrNull(""))
    assertNull(CubeState.fromStickerCodesOrNull(encoded.dropLast(1)))
    assertNull(CubeState.fromStickerCodesOrNull(encoded + "G"))
    assertNull(CubeState.fromStickerCodesOrNull(encoded.lowercase()))
    assertNull(CubeState.fromStickerCodesOrNull("X" + encoded.drop(1)))
  }

  @Test
  fun moveNotationParsingFormattingAndInverse() {
    assertEquals(36, Move.entries.size)
    assertEquals(18, Move.OUTER_FACE_MOVES.size)
    assertEquals(36, Move.entries.map { it.notation }.toSet().size)

    for (move in Move.entries) {
      assertEquals(move, Move.fromNotationOrNull(move.notation))
      assertEquals(move, move.inverse().inverse())
    }

    assertNull(Move.fromNotationOrNull(""))
    assertNull(Move.fromNotationOrNull("r"))
    assertNull(Move.fromNotationOrNull("X"))
    assertNull(Move.fromNotationOrNull("Y'"))
    assertNull(Move.fromNotationOrNull("Z2"))
    assertNull(Move.fromNotationOrNull("R3"))
    assertNull(Move.fromNotationOrNull("R "))

    val parsed = Move.parseMovesOrNull("  R\tU'  F2\nx  y' z2 ")
    assertNotNull(parsed)
    assertEquals(listOf(Move.R, Move.U_PRIME, Move.F2, Move.X, Move.Y_PRIME, Move.Z2), parsed)
    assertEquals("R U' F2 x y' z2", Move.formatMoves(parsed!!))
    assertEquals("", Move.formatMoves(emptyList()))

    assertNull(Move.parseMovesOrNull(""))
    assertNull(Move.parseMovesOrNull("   \t\n  "))
    assertNull(Move.parseMovesOrNull("R U invalid"))
    assertNull(Move.parseMovesOrNull("R X"))
  }

  @Test
  fun allThirtySixMovesSatisfyGroupOrdersAndInverses() {
    val startStates =
      listOf(
        CubeState.solved(),
        CubeState.solved().apply(Move.parseMovesOrNull("R U2 F' D L2 B M' E S'")!!),
      )

    for (start in startStates) {
      for (move in Move.entries) {
        val afterOne = start.apply(move)
        assertNotEquals("Move $move should change cube state", start, afterOne)
        assertEquals(
          "Move $move followed by inverse should restore state",
          start,
          afterOne.apply(move.inverse()),
        )

        val isDouble = move.notation.endsWith("2")
        if (isDouble) {
          assertEquals(move, move.inverse())
          assertEquals("Move $move should have order 2", start, afterOne.apply(move))
        } else {
          assertNotEquals(move, move.inverse())
          val afterTwo = afterOne.apply(move)
          val afterThree = afterTwo.apply(move)
          val afterFour = afterThree.apply(move)
          assertNotEquals("Move $move should not have order 2", start, afterTwo)
          assertNotEquals("Move $move should not have order 3", start, afterThree)
          assertEquals("Move $move should have order 4", start, afterFour)

          val baseNotation = move.notation.removeSuffix("'")
          val doubleMove = Move.fromNotationOrNull("${baseNotation}2")!!
          assertEquals(
            "Two applications of $move should equal $doubleMove",
            start.apply(doubleMove),
            afterTwo,
          )
        }
      }
    }
  }

  @Test
  fun wholeCubeRotationsMatchCompositeMoves() {
    val startStates =
      listOf(
        CubeState.solved(),
        CubeState.solved().apply(Move.parseMovesOrNull("F R U' B2 L D' M S2")!!),
      )

    for (start in startStates) {
      assertEquals(start.apply(listOf(Move.R, Move.L_PRIME, Move.M_PRIME)), start.apply(Move.X))
      assertEquals(start.apply(listOf(Move.U, Move.E_PRIME, Move.D_PRIME)), start.apply(Move.Y))
      assertEquals(start.apply(listOf(Move.F, Move.S, Move.B_PRIME)), start.apply(Move.Z))
    }
  }

  @Test
  fun colorCountsAreConservedAcrossArbitrarySequences() {
    val random = Random(42)
    var cube = CubeState.solved()
    repeat(100) {
      val batch = List(30) { Move.entries[random.nextInt(Move.entries.size)] }
      cube = cube.apply(batch)
      val counts = cube.toStickerCodes().groupingBy { it }.eachCount()
      assertEquals(6, counts.size)
      for (color in CubeColor.entries) {
        assertEquals(9, counts[color.code])
      }
    }
  }

  @Test
  fun spotChecksMatchTypeScriptTransform() {
    // Verified directly against `transform()` in `src/transform.ts`.
    val cases =
      listOf(
        "R" to "GGYGGYGGYWBBWBBWBBRRRRRRRRROOOOOOOOOWWGWWGWWGYYBYYBYYB",
        "U" to "RRRGGGGGGOOOBBBBBBBBBRRRRRRGGGOOOOOOWWWWWWWWWYYYYYYYYY",
        "F" to "GGGGGGGGGBBBBBBBBBWRRWRRWRROOYOOYOOYWWWWWWOOORRRYYYYYY",
        "L" to "WGGWGGWGGBBYBBYBBYRRRRRRRRROOOOOOOOOBWWBWWBWWGYYGYYGYY",
        "D" to "GGGGGGOOOBBBBBBRRRRRRRRRGGGOOOOOOBBBWWWWWWWWWYYYYYYYYY",
        "B" to "GGGGGGGGGBBBBBBBBBRRYRRYRRYWOOWOOWOORRRWWWWWWYYYYYYOOO",
        "M" to "GWGGWGGWGBYBBYBBYBRRRRRRRRROOOOOOOOOWBWWBWWBWYGYYGYYGY",
        "E" to "GGGOOOGGGBBBRRRBBBRRRGGGRRROOOBBBOOOWWWWWWWWWYYYYYYYYY",
        "S" to "GGGGGGGGGBBBBBBBBBRWRRWRRWROYOOYOOYOWWWOOOWWWYYYRRRYYY",
        "x" to "YYYYYYYYYWWWWWWWWWRRRRRRRRROOOOOOOOOGGGGGGGGGBBBBBBBBB",
        "y" to "RRRRRRRRROOOOOOOOOBBBBBBBBBGGGGGGGGGWWWWWWWWWYYYYYYYYY",
        "z" to "GGGGGGGGGBBBBBBBBBWWWWWWWWWYYYYYYYYYOOOOOOOOORRRRRRRRR",
        "R U R' U'" to "GGYGGWGGGBRRBBBBBBRRWBRRWRRBOOOOOOOOWWOWWGWWGYYRYYYYYY",
        "R U2 F' D L2 B" to "RYYBGGYOGYWGRBGBBOBOOYRBWGOWBWWOOYRRORGYWWBRRGYRGYOBWW",
      )

    for ((notation, expectedCodes) in cases) {
      val moves = Move.parseMovesOrNull(notation)!!
      val actual = CubeState.solved().apply(moves).toStickerCodes()
      assertEquals("Mismatch for sequence: $notation", expectedCodes, actual)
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
