package com.cubescrambler.app

import android.content.res.Configuration
import android.graphics.Color
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.annotation.StringRes
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.MenuBook
import androidx.compose.material.icons.rounded.Settings
import androidx.compose.material.icons.rounded.Shuffle
import androidx.compose.material.icons.rounded.Timer
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SegmentedButton
import androidx.compose.material3.SegmentedButtonDefaults
import androidx.compose.material3.SheetValue
import androidx.compose.material3.SingleChoiceSegmentedButtonRow
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.rememberBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.navigation.NavDestination.Companion.hierarchy
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.cubescrambler.app.ui.theme.CubeScramblerTheme
import com.cubescrambler.app.ui.theme.ThemeMode

class MainActivity : ComponentActivity() {
  private var currentUseDarkTheme = false

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    val appContainer = (application as CubeScramblerApplication).appContainer
    currentUseDarkTheme =
      when (appContainer.themeMode.value) {
        ThemeMode.SYSTEM ->
          (resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK) ==
            Configuration.UI_MODE_NIGHT_YES
        ThemeMode.LIGHT -> false
        ThemeMode.DARK -> true
      }
    applyEdgeToEdge()
    setContent {
      val themeMode by appContainer.themeMode.collectAsStateWithLifecycle()
      val useDarkTheme =
        when (themeMode) {
          ThemeMode.SYSTEM -> isSystemInDarkTheme()
          ThemeMode.LIGHT -> false
          ThemeMode.DARK -> true
        }

      DisposableEffect(useDarkTheme) {
        currentUseDarkTheme = useDarkTheme
        applyEdgeToEdge()
        onDispose {}
      }

      CubeScramblerTheme(themeMode = themeMode) {
        CubeScramblerApp(
          themeMode = themeMode,
          onThemeModeSelected = appContainer::setThemeMode,
        )
      }
    }
  }

  private fun applyEdgeToEdge() {
    val barStyle = SystemBarStyle.auto(Color.TRANSPARENT, Color.TRANSPARENT) { currentUseDarkTheme }
    enableEdgeToEdge(statusBarStyle = barStyle, navigationBarStyle = barStyle)
  }
}

internal object SettingsTestTags {
  const val THEME_LIGHT: String = "settings_theme_light"
  const val THEME_DARK: String = "settings_theme_dark"
  const val THEME_AUTO: String = "settings_theme_auto"
}

private data class ThemeOption(
  val mode: ThemeMode,
  @param:StringRes val labelRes: Int,
  val testTag: String,
)

private val THEME_OPTIONS: List<ThemeOption> =
  listOf(
    ThemeOption(ThemeMode.LIGHT, R.string.settings_theme_light, SettingsTestTags.THEME_LIGHT),
    ThemeOption(ThemeMode.DARK, R.string.settings_theme_dark, SettingsTestTags.THEME_DARK),
    ThemeOption(ThemeMode.SYSTEM, R.string.settings_theme_auto, SettingsTestTags.THEME_AUTO),
  )

internal enum class AppDestination(
  val route: String,
  @param:StringRes val labelRes: Int,
  @param:StringRes val placeholderSubtitleRes: Int,
  val icon: ImageVector,
) {
  Scrambler(
    route = "scrambler",
    labelRes = R.string.nav_scrambler,
    placeholderSubtitleRes = R.string.scrambler_placeholder_subtitle,
    icon = Icons.Rounded.Shuffle,
  ),
  Algorithms(
    route = "algorithms",
    labelRes = R.string.nav_algorithms,
    placeholderSubtitleRes = R.string.algorithms_placeholder_subtitle,
    icon = Icons.AutoMirrored.Rounded.MenuBook,
  ),
  Timer(
    route = "timer",
    labelRes = R.string.nav_timer,
    placeholderSubtitleRes = R.string.timer_placeholder_subtitle,
    icon = Icons.Rounded.Timer,
  ),
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CubeScramblerApp(
  themeMode: ThemeMode = ThemeMode.SYSTEM,
  onThemeModeSelected: (ThemeMode) -> Unit = {},
) {
  val navController = rememberNavController()
  val navBackStackEntry by navController.currentBackStackEntryAsState()
  val currentDestination = navBackStackEntry?.destination
  var showSettingsSheet by rememberSaveable { mutableStateOf(false) }

  Scaffold(
    modifier = Modifier.fillMaxSize(),
    topBar = {
      TopAppBar(
        title = { Text(text = stringResource(R.string.app_name)) },
        actions = {
          IconButton(onClick = { showSettingsSheet = true }) {
            Icon(
              imageVector = Icons.Rounded.Settings,
              contentDescription = stringResource(R.string.settings),
            )
          }
        },
      )
    },
    bottomBar = {
      NavigationBar {
        AppDestination.entries.forEach { destination ->
          val label = stringResource(destination.labelRes)
          val selected =
            currentDestination?.hierarchy?.any { it.route == destination.route } == true
          NavigationBarItem(
            selected = selected,
            onClick = {
              navController.navigate(destination.route) {
                popUpTo(navController.graph.findStartDestination().id) {
                  saveState = true
                }
                launchSingleTop = true
                restoreState = true
              }
            },
            icon = { Icon(imageVector = destination.icon, contentDescription = null) },
            label = { Text(text = label) },
          )
        }
      }
    },
  ) { innerPadding ->
    NavHost(
      navController = navController,
      startDestination = AppDestination.Scrambler.route,
      modifier = Modifier.fillMaxSize().padding(innerPadding),
    ) {
      AppDestination.entries.forEach { destination ->
        composable(route = destination.route) {
          PlaceholderScreen(
            title = stringResource(destination.labelRes),
            subtitle = stringResource(destination.placeholderSubtitleRes),
          )
        }
      }
    }
  }

  if (showSettingsSheet) {
    val sheetState =
      rememberBottomSheetState(
        initialValue = SheetValue.Hidden,
        enabledValues = setOf(SheetValue.Hidden, SheetValue.Expanded),
      )
    ModalBottomSheet(
      onDismissRequest = { showSettingsSheet = false },
      sheetState = sheetState,
    ) {
      SettingsSheetContent(
        themeMode = themeMode,
        onThemeModeSelected = onThemeModeSelected,
        modifier = Modifier.fillMaxWidth().padding(horizontal = 24.dp, vertical = 16.dp),
      )
    }
  }
}

@Composable
private fun PlaceholderScreen(
  title: String,
  subtitle: String,
  modifier: Modifier = Modifier,
) {
  Column(
    modifier = modifier.fillMaxSize().padding(24.dp),
    verticalArrangement = Arrangement.Center,
    horizontalAlignment = Alignment.CenterHorizontally,
  ) {
    Text(
      text = title,
      style = MaterialTheme.typography.headlineMedium,
      textAlign = TextAlign.Center,
    )
    Spacer(modifier = Modifier.height(8.dp))
    Text(
      text = subtitle,
      style = MaterialTheme.typography.bodyMedium,
      color = MaterialTheme.colorScheme.onSurfaceVariant,
      textAlign = TextAlign.Center,
    )
  }
}

@Composable
private fun SettingsSheetContent(
  themeMode: ThemeMode,
  onThemeModeSelected: (ThemeMode) -> Unit,
  modifier: Modifier = Modifier,
) {
  Column(
    modifier = modifier,
    verticalArrangement = Arrangement.spacedBy(12.dp),
  ) {
    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
      Text(
        text = stringResource(R.string.settings),
        style = MaterialTheme.typography.headlineSmall,
      )
      Text(
        text = stringResource(R.string.version_label, BuildConfig.VERSION_NAME),
        style = MaterialTheme.typography.bodyLarge,
        color = MaterialTheme.colorScheme.onSurfaceVariant,
      )
    }
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
      Text(
        text = stringResource(R.string.settings_theme_label),
        style = MaterialTheme.typography.titleSmall,
      )
      SingleChoiceSegmentedButtonRow(modifier = Modifier.fillMaxWidth()) {
        THEME_OPTIONS.forEachIndexed { index, option ->
          SegmentedButton(
            shape = SegmentedButtonDefaults.itemShape(index = index, count = THEME_OPTIONS.size),
            onClick = { onThemeModeSelected(option.mode) },
            selected = themeMode == option.mode,
            modifier = Modifier.testTag(option.testTag),
          ) {
            Text(text = stringResource(option.labelRes))
          }
        }
      }
      Text(
        text = stringResource(R.string.settings_more_controls_soon),
        style = MaterialTheme.typography.bodyMedium,
        color = MaterialTheme.colorScheme.onSurfaceVariant,
      )
    }
    Spacer(modifier = Modifier.height(16.dp))
  }
}
