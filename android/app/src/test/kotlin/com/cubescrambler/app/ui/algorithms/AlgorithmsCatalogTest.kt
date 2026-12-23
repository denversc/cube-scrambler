package com.cubescrambler.app.ui.algorithms

import com.cubescrambler.app.R
import io.kotest.assertions.throwables.shouldThrow
import io.kotest.matchers.collections.shouldBeUnique
import io.kotest.matchers.collections.shouldContainExactly
import io.kotest.matchers.collections.shouldHaveSize
import io.kotest.matchers.floats.shouldBeWithinPercentageOf
import io.kotest.matchers.shouldBe
import io.kotest.matchers.types.shouldBeInstanceOf
import org.junit.Test

class AlgorithmsCatalogTest {
  @Test
  fun catalogContainsExpectedSectionAndCaseCounts() {
    AlgorithmsCatalog.sections.map { it.id } shouldContainExactly
      listOf(
        AlgorithmSectionId.OLL_EDGES,
        AlgorithmSectionId.OLL_CORNERS,
        AlgorithmSectionId.PLL_CORNERS,
        AlgorithmSectionId.PLL_EDGES,
      )
    AlgorithmsCatalog.sectionsFor(AlgorithmTab.OLL).flatMap { it.cases } shouldHaveSize 10
    AlgorithmsCatalog.sectionsFor(AlgorithmTab.PLL).flatMap { it.cases } shouldHaveSize 6
    AlgorithmsCatalog.allCases shouldHaveSize 16

    AlgorithmsCatalog.allCases.map { it.id }.shouldBeUnique()
    AlgorithmsCatalog.allCases.map { it.nameRes }.shouldBeUnique()
  }

  @Test
  fun ollCasesMatchExactNotationAndStickerGeometry() {
    val cross =
      setOf(
        StickerCell(0, 1),
        StickerCell(1, 0),
        StickerCell(1, 1),
        StickerCell(1, 2),
        StickerCell(2, 1),
      )

    fun assertOll(
      id: String,
      expectedNameRes: Int,
      expectedChunks: List<String>,
      expectedTop: Set<StickerCell>,
      expectedBars: Set<SideBar>,
    ) {
      val entry = AlgorithmsCatalog.allCases.first { it.id == id }
      entry.nameRes shouldBe expectedNameRes
      entry.chunks shouldContainExactly expectedChunks
      val diagram = entry.diagram.shouldBeInstanceOf<AlgorithmDiagram.Oll>()
      diagram.topYellow shouldBe expectedTop
      diagram.sideBars shouldBe expectedBars
    }

    assertOll(
      id = "oll-dot",
      expectedNameRes = R.string.algorithms_case_oll_dot,
      expectedChunks = listOf("F R U R' U' F'", "f R U R' U' f'"),
      expectedTop = setOf(StickerCell(1, 1)),
      expectedBars =
        setOf(
          SideBar(SideBarSide.TOP, 1),
          SideBar(SideBarSide.BOTTOM, 1),
          SideBar(SideBarSide.LEFT, 1),
          SideBar(SideBarSide.RIGHT, 1),
        ),
    )
    assertOll(
      id = "oll-line",
      expectedNameRes = R.string.algorithms_case_oll_line,
      expectedChunks = listOf("F R U R' U' F'"),
      expectedTop = setOf(StickerCell(1, 0), StickerCell(1, 1), StickerCell(1, 2)),
      expectedBars = setOf(SideBar(SideBarSide.TOP, 1), SideBar(SideBarSide.BOTTOM, 1)),
    )
    assertOll(
      id = "oll-l-shape",
      expectedNameRes = R.string.algorithms_case_oll_l_shape,
      expectedChunks = listOf("f R U R' U' f'"),
      expectedTop = setOf(StickerCell(1, 1), StickerCell(1, 2), StickerCell(2, 1)),
      expectedBars = setOf(SideBar(SideBarSide.TOP, 1), SideBar(SideBarSide.LEFT, 1)),
    )
    assertOll(
      id = "oll-sune",
      expectedNameRes = R.string.algorithms_case_oll_sune,
      expectedChunks = listOf("R U R' U", "R U2 R'"),
      expectedTop = cross + StickerCell(2, 0),
      expectedBars =
        setOf(
          SideBar(SideBarSide.TOP, 0),
          SideBar(SideBarSide.RIGHT, 0),
          SideBar(SideBarSide.BOTTOM, 2),
        ),
    )
    assertOll(
      id = "oll-antisune",
      expectedNameRes = R.string.algorithms_case_oll_antisune,
      expectedChunks = listOf("R U2 R' U'", "R U' R'"),
      expectedTop = cross + StickerCell(0, 2),
      expectedBars =
        setOf(
          SideBar(SideBarSide.LEFT, 0),
          SideBar(SideBarSide.BOTTOM, 0),
          SideBar(SideBarSide.RIGHT, 2),
        ),
    )
    assertOll(
      id = "oll-h",
      expectedNameRes = R.string.algorithms_case_oll_h,
      expectedChunks = listOf("R U R' U", "R U' R' U", "R U2 R'"),
      expectedTop = cross,
      expectedBars =
        setOf(
          SideBar(SideBarSide.LEFT, 0),
          SideBar(SideBarSide.LEFT, 2),
          SideBar(SideBarSide.RIGHT, 0),
          SideBar(SideBarSide.RIGHT, 2),
        ),
    )
    assertOll(
      id = "oll-pi",
      expectedNameRes = R.string.algorithms_case_oll_pi,
      expectedChunks = listOf("R U2 R2 U'", "R2 U' R2 U2 R"),
      expectedTop = cross,
      expectedBars =
        setOf(
          SideBar(SideBarSide.LEFT, 0),
          SideBar(SideBarSide.LEFT, 2),
          SideBar(SideBarSide.TOP, 2),
          SideBar(SideBarSide.BOTTOM, 2),
        ),
    )
    assertOll(
      id = "oll-l",
      expectedNameRes = R.string.algorithms_case_oll_l,
      expectedChunks = listOf("F R' F'", "r U R U' r'"),
      expectedTop = cross + setOf(StickerCell(0, 0), StickerCell(2, 2)),
      expectedBars = setOf(SideBar(SideBarSide.BOTTOM, 0), SideBar(SideBarSide.RIGHT, 0)),
    )
    assertOll(
      id = "oll-t",
      expectedNameRes = R.string.algorithms_case_oll_t,
      expectedChunks = listOf("r U R' U' r'", "F R F'"),
      expectedTop = cross + setOf(StickerCell(0, 2), StickerCell(2, 2)),
      expectedBars = setOf(SideBar(SideBarSide.TOP, 0), SideBar(SideBarSide.BOTTOM, 0)),
    )
    assertOll(
      id = "oll-u",
      expectedNameRes = R.string.algorithms_case_oll_u,
      expectedChunks = listOf("R2 D R' U2", "R D' R' U2 R'"),
      expectedTop = cross + setOf(StickerCell(0, 0), StickerCell(0, 2)),
      expectedBars = setOf(SideBar(SideBarSide.BOTTOM, 0), SideBar(SideBarSide.BOTTOM, 2)),
    )
  }

  @Test
  fun pllCasesMatchExactNotationAndArrowOrder() {
    fun assertPll(
      id: String,
      expectedNameRes: Int,
      expectedChunks: List<String>,
      expectedArrows: List<DiagramArrow>,
    ) {
      val entry = AlgorithmsCatalog.allCases.first { it.id == id }
      entry.nameRes shouldBe expectedNameRes
      entry.chunks shouldContainExactly expectedChunks
      val diagram = entry.diagram.shouldBeInstanceOf<AlgorithmDiagram.Pll>()
      diagram.arrows shouldContainExactly expectedArrows
    }

    assertPll(
      id = "pll-t",
      expectedNameRes = R.string.algorithms_case_pll_t,
      expectedChunks = listOf("R U R' U'", "R' F R2 U' R' U'", "R U R' F'"),
      expectedArrows = listOf(DiagramArrow(58f, 22f, 58f, 58f, bidirectional = true)),
    )
    assertPll(
      id = "pll-y",
      expectedNameRes = R.string.algorithms_case_pll_y,
      expectedChunks = listOf("F R U' R' U'", "R U R' F'", "R U R' U'", "R' F R F'"),
      expectedArrows = listOf(DiagramArrow(22f, 22f, 58f, 58f, bidirectional = true)),
    )
    assertPll(
      id = "pll-ua",
      expectedNameRes = R.string.algorithms_case_pll_ua,
      expectedChunks = listOf("M2 U M", "U2 M' U M2"),
      expectedArrows =
        listOf(
          DiagramArrow(25f, 40f, 55f, 40f, bidirectional = false),
          DiagramArrow(58f, 43f, 43f, 58f, bidirectional = false),
          DiagramArrow(37f, 58f, 22f, 43f, bidirectional = false),
        ),
    )
    assertPll(
      id = "pll-ub",
      expectedNameRes = R.string.algorithms_case_pll_ub,
      expectedChunks = listOf("M2 U' M", "U2 M' U' M2"),
      expectedArrows =
        listOf(
          DiagramArrow(55f, 40f, 25f, 40f, bidirectional = false),
          DiagramArrow(22f, 43f, 37f, 58f, bidirectional = false),
          DiagramArrow(43f, 58f, 58f, 43f, bidirectional = false),
        ),
    )
    assertPll(
      id = "pll-h",
      expectedNameRes = R.string.algorithms_case_pll_h,
      expectedChunks = listOf("M2 U M2", "U2 M2 U M2"),
      expectedArrows =
        listOf(
          DiagramArrow(22f, 40f, 58f, 40f, bidirectional = true),
          DiagramArrow(40f, 22f, 40f, 58f, bidirectional = true),
        ),
    )
    assertPll(
      id = "pll-z",
      expectedNameRes = R.string.algorithms_case_pll_z,
      expectedChunks = listOf("M' U M2 U", "M2 U M'", "U2 M2"),
      expectedArrows =
        listOf(
          DiagramArrow(22f, 40f, 40f, 22f, bidirectional = true),
          DiagramArrow(40f, 58f, 58f, 40f, bidirectional = true),
        ),
    )
  }

  @Test
  fun arrowPolygonMatchesSvgNotchedChevronDimensions() {
    val single = computeArrowPolygon(DiagramArrow(25f, 40f, 55f, 40f, bidirectional = false))
    single.size shouldBe 14
    // Tip at 55 + 3.375 = 58.375, wings at 55 - 7.875 = 47.125 and y = 40 ± 6.0.
    single[6].shouldBeWithinPercentageOf(58.375f, 0.01)
    single[7].shouldBeWithinPercentageOf(40f, 0.01)
    single[4].shouldBeWithinPercentageOf(47.125f, 0.01)
    single[5].shouldBeWithinPercentageOf(34f, 0.01)
    single[8].shouldBeWithinPercentageOf(47.125f, 0.01)
    single[9].shouldBeWithinPercentageOf(46f, 0.01)
    // Shaft-to-chevron junction at 55 - 6.1875 = 48.8125, y = 40 ± 1.5.
    single[2].shouldBeWithinPercentageOf(48.8125f, 0.01)
    single[3].shouldBeWithinPercentageOf(38.5f, 0.01)

    val dbl = computeArrowPolygon(DiagramArrow(22f, 40f, 58f, 40f, bidirectional = true))
    dbl.size shouldBe 20
    dbl[6].shouldBeWithinPercentageOf(61.375f, 0.01)
    dbl[16].shouldBeWithinPercentageOf(18.625f, 0.01)

    val degenerate = computeArrowPolygon(DiagramArrow(40f, 40f, 40f, 40f, bidirectional = false))
    degenerate.size shouldBe 0
  }

  @Test
  fun modelPreconditionsRejectOutOfRangeCoordinates() {
    shouldThrow<IllegalArgumentException> { StickerCell(-1, 0) }
    shouldThrow<IllegalArgumentException> { StickerCell(0, 3) }
    shouldThrow<IllegalArgumentException> { SideBar(SideBarSide.TOP, 3) }
  }
}
