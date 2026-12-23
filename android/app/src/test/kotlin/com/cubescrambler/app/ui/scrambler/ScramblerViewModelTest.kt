package com.cubescrambler.app.ui.scrambler

import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.PreferenceDataStoreFactory
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.emptyPreferences
import androidx.datastore.preferences.core.preferencesOf
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.ViewModelStore
import com.cubescrambler.app.data.SettingsRepository
import com.cubescrambler.cube.CubeState
import com.cubescrambler.cube.DEFAULT_SCRAMBLE_LENGTH
import com.cubescrambler.cube.Move
import com.cubescrambler.cube.ScrambledCube
import io.kotest.matchers.booleans.shouldBeTrue
import io.kotest.matchers.collections.shouldHaveSize
import io.kotest.matchers.shouldBe
import io.kotest.matchers.types.shouldBeInstanceOf
import java.io.File
import java.io.IOException
import java.util.concurrent.atomic.AtomicInteger
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.test.StandardTestDispatcher
import kotlinx.coroutines.test.TestScope
import kotlinx.coroutines.test.resetMain
import kotlinx.coroutines.test.runTest
import kotlinx.coroutines.test.setMain
import org.junit.After
import org.junit.Before
import org.junit.Rule
import org.junit.Test
import org.junit.rules.TemporaryFolder

@OptIn(ExperimentalCoroutinesApi::class)
class ScramblerViewModelTest {
  @get:Rule val tempFolder = TemporaryFolder()

  private val testDispatcher = StandardTestDispatcher()
  private val viewModelStores = mutableListOf<ViewModelStore>()

  @Before
  fun setUp() {
    Dispatchers.setMain(testDispatcher)
  }

  @After
  fun tearDown() {
    viewModelStores.forEach { it.clear() }
    viewModelStores.clear()
    Dispatchers.resetMain()
  }

  private fun TestScope.createDataStore(): DataStore<Preferences> =
    PreferenceDataStoreFactory.create(
      scope = backgroundScope,
      produceFile = { File(tempFolder.root, "scrambler_test.preferences_pb") },
    )

  private fun createViewModel(
    repository: SettingsRepository,
    scrambleGenerator: () -> ScrambledCube,
    onError: (String, IOException) -> Unit = { msg, e ->
      throw AssertionError("Unexpected error: $msg", e)
    },
  ): ScramblerViewModel {
    val store = ViewModelStore().also(viewModelStores::add)
    val factory =
      object : ViewModelProvider.Factory {
        @Suppress("UNCHECKED_CAST")
        override fun <T : androidx.lifecycle.ViewModel> create(modelClass: Class<T>): T =
          ScramblerViewModel(
            settingsRepository = repository,
            scrambleGenerator = scrambleGenerator,
            onError = onError,
          )
            as T
      }
    return ViewModelProvider(store, factory)[ScramblerViewModel::class.java]
  }

  @Test
  fun restoresExistingLastScrambleOnColdStartWithoutOverwriting() =
    runTest(testDispatcher) {
      val backingDataStore = createDataStore()
      val seedRepository = SettingsRepository(backingDataStore)
      val savedScramble = listOf(Move.R, Move.U_PRIME, Move.F2, Move.D, Move.L2)
      seedRepository.setLastScramble(savedScramble)
      seedRepository.setScramblerTextScale(125)
      seedRepository.setScramblerCubeScale(75)

      val writeCount = AtomicInteger(0)
      val countingDataStore =
        object : DataStore<Preferences> by backingDataStore {
          override suspend fun updateData(
            transform: suspend (t: Preferences) -> Preferences,
          ): Preferences {
            writeCount.incrementAndGet()
            return backingDataStore.updateData(transform)
          }
        }
      val repository = SettingsRepository(countingDataStore)
      var generatorCalls = 0

      val viewModel =
        createViewModel(
          repository = repository,
          scrambleGenerator = {
            generatorCalls++
            ScrambledCube(CubeState.solved(), emptyList())
          },
        )

      val loaded = viewModel.uiState.first { it.isLoaded }
      loaded.isLoaded.shouldBeTrue()
      loaded.moves shouldBe savedScramble
      loaded.cubeState shouldBe CubeState.solved().apply(savedScramble)
      loaded.textScale shouldBe 125
      loaded.cubeScale shouldBe 75
      loaded.generationId shouldBe 0L
      generatorCalls shouldBe 0
      writeCount.get() shouldBe 0
    }

  @Test
  fun generatesAndPersistsFreshScrambleWhenLastScrambleIsNull() =
    runTest(testDispatcher) {
      val repository = SettingsRepository(createDataStore())
      val store = ViewModelStore().also(viewModelStores::add)
      val viewModel =
        ViewModelProvider(store, ScramblerViewModel.factory(repository))[
          ScramblerViewModel::class.java,
        ]

      val loaded = viewModel.uiState.first { it.isLoaded }
      loaded.isLoaded.shouldBeTrue()
      loaded.moves shouldHaveSize DEFAULT_SCRAMBLE_LENGTH
      loaded.cubeState shouldBe CubeState.solved().apply(loaded.moves)
      loaded.generationId shouldBe 1L

      val persisted = repository.settings.first { it.lastScramble != null }
      persisted.lastScramble shouldBe loaded.moves
    }

  @Test
  fun generateNewScrambleUpdatesStateAndPersistsToDataStore() =
    runTest(testDispatcher) {
      val repository = SettingsRepository(createDataStore())
      val firstScramble = listOf(Move.R, Move.U, Move.R_PRIME, Move.U_PRIME)
      val secondScramble = listOf(Move.F2, Move.B_PRIME, Move.L, Move.D2, Move.U)
      val queue = ArrayDeque(listOf(firstScramble, secondScramble))

      val viewModel =
        createViewModel(
          repository = repository,
          scrambleGenerator = {
            val moves = queue.removeFirst()
            ScrambledCube(CubeState.solved().apply(moves), moves)
          },
        )

      val initial = viewModel.uiState.first { it.isLoaded }
      initial.moves shouldBe firstScramble
      initial.generationId shouldBe 1L

      viewModel.generateNewScramble()

      val updated = viewModel.uiState.value
      updated.moves shouldBe secondScramble
      updated.cubeState shouldBe CubeState.solved().apply(secondScramble)
      updated.generationId shouldBe 2L

      val persisted = repository.settings.first { it.lastScramble == secondScramble }
      persisted.lastScramble shouldBe secondScramble
    }

  @Test
  fun updatesScalesLiveWhenSettingsRepositoryChanges() =
    runTest(testDispatcher) {
      val repository = SettingsRepository(createDataStore())
      val savedScramble = listOf(Move.U2, Move.R_PRIME, Move.F)
      repository.setLastScramble(savedScramble)

      val viewModel =
        createViewModel(
          repository = repository,
          scrambleGenerator = { ScrambledCube(CubeState.solved(), emptyList()) },
        )

      viewModel.uiState.first { it.isLoaded }

      repository.setScramblerTextScale(150)
      repository.setScramblerCubeScale(175)

      val updated = viewModel.uiState.first { it.textScale == 150 && it.cubeScale == 175 }
      updated.moves shouldBe savedScramble
      updated.generationId shouldBe 0L
    }

  @Test
  fun survivesDataStoreIoExceptionViaOnError() =
    runTest(testDispatcher) {
      val prefsFlow =
        MutableStateFlow<Preferences>(
          preferencesOf(
            SettingsRepository.Keys.SCRAMBLER_TEXT_SCALE to 100,
          ),
        )
      val failingDataStore =
        object : DataStore<Preferences> {
          override val data: Flow<Preferences> = prefsFlow

          override suspend fun updateData(
            transform: suspend (t: Preferences) -> Preferences,
          ): Preferences {
            throw IOException("disk full")
          }
        }
      val repository = SettingsRepository(failingDataStore)
      val errors = mutableListOf<Pair<String, IOException>>()
      val firstScramble = listOf(Move.R, Move.F_PRIME)
      val secondScramble = listOf(Move.L2, Move.D)
      val queue = ArrayDeque(listOf(firstScramble, secondScramble))

      val viewModel =
        createViewModel(
          repository = repository,
          scrambleGenerator = {
            val moves = queue.removeFirst()
            ScrambledCube(CubeState.solved().apply(moves), moves)
          },
          onError = { msg, e -> errors.add(msg to e) },
        )

      val initial = viewModel.uiState.first { it.isLoaded }
      initial.moves shouldBe firstScramble
      initial.generationId shouldBe 1L
      testDispatcher.scheduler.advanceUntilIdle()
      errors shouldHaveSize 1
      errors[0].second.shouldBeInstanceOf<IOException>()

      viewModel.generateNewScramble()
      val updated = viewModel.uiState.value
      updated.moves shouldBe secondScramble
      updated.generationId shouldBe 2L
      testDispatcher.scheduler.advanceUntilIdle()
      errors shouldHaveSize 2

      // Updating an unrelated preference must not clobber the active scramble when persist failed.
      prefsFlow.value =
        preferencesOf(
          SettingsRepository.Keys.SCRAMBLER_TEXT_SCALE to 125,
        )
      val rescaled = viewModel.uiState.first { it.textScale == 125 }
      rescaled.moves shouldBe secondScramble
    }

  @Test
  fun appliesExternalLastScrambleUpdateWhenIdle() =
    runTest(testDispatcher) {
      val prefsFlow = MutableStateFlow(emptyPreferences())
      val fakeDataStore =
        object : DataStore<Preferences> {
          override val data: Flow<Preferences> = prefsFlow

          override suspend fun updateData(
            transform: suspend (t: Preferences) -> Preferences,
          ): Preferences {
            val next = transform(prefsFlow.value)
            prefsFlow.value = next
            return next
          }
        }
      val repository = SettingsRepository(fakeDataStore)
      val initialScramble = listOf(Move.R, Move.U)
      val externalScramble = listOf(Move.B2, Move.L_PRIME, Move.D)

      val viewModel =
        createViewModel(
          repository = repository,
          scrambleGenerator = {
            ScrambledCube(CubeState.solved().apply(initialScramble), initialScramble)
          },
        )

      viewModel.uiState.first { it.isLoaded }
      testDispatcher.scheduler.advanceUntilIdle()

      prefsFlow.value =
        preferencesOf(
          SettingsRepository.Keys.LAST_SCRAMBLE to Move.formatMoves(externalScramble),
        )

      val updated = viewModel.uiState.first { it.moves == externalScramble }
      updated.cubeState shouldBe CubeState.solved().apply(externalScramble)
      updated.generationId shouldBe 2L
    }
}
