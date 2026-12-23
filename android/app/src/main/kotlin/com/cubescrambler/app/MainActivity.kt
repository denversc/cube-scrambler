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
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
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
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.ScaffoldDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.NavDestination.Companion.hierarchy
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.cubescrambler.app.ui.algorithms.AlgorithmsScreen
import com.cubescrambler.app.ui.algorithms.AlgorithmsViewModel
import com.cubescrambler.app.ui.scrambler.ScramblerScreen
import com.cubescrambler.app.ui.scrambler.ScramblerViewModel
import com.cubescrambler.app.ui.settings.SettingsScreen
import com.cubescrambler.app.ui.settings.SettingsViewModel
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
        val settingsViewModelFactory =
          remember(appContainer) { appContainer.settingsViewModelFactory() }
        val scramblerViewModelFactory =
          remember(appContainer) { appContainer.scramblerViewModelFactory() }
        val algorithmsViewModelFactory =
          remember(appContainer) { appContainer.algorithmsViewModelFactory() }
        CubeScramblerApp(
          settingsViewModelFactory = settingsViewModelFactory,
          scramblerViewModelFactory = scramblerViewModelFactory,
          algorithmsViewModelFactory = algorithmsViewModelFactory,
          isDarkTheme = useDarkTheme,
        )
      }
    }
  }

  private fun applyEdgeToEdge() {
    val barStyle = SystemBarStyle.auto(Color.TRANSPARENT, Color.TRANSPARENT) { currentUseDarkTheme }
    enableEdgeToEdge(statusBarStyle = barStyle, navigationBarStyle = barStyle)
  }
}

private const val SETTINGS_ROUTE = "settings"

internal enum class AppDestination(
  val route: String,
  @param:StringRes val labelRes: Int,
  val icon: ImageVector,
) {
  Scrambler(
    route = "scrambler",
    labelRes = R.string.nav_scrambler,
    icon = Icons.Rounded.Shuffle,
  ),
  Algorithms(
    route = "algorithms",
    labelRes = R.string.nav_algorithms,
    icon = Icons.AutoMirrored.Rounded.MenuBook,
  ),
  Timer(
    route = "timer",
    labelRes = R.string.nav_timer,
    icon = Icons.Rounded.Timer,
  ),
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CubeScramblerApp(
  settingsViewModelFactory: ViewModelProvider.Factory,
  scramblerViewModelFactory: ViewModelProvider.Factory,
  algorithmsViewModelFactory: ViewModelProvider.Factory,
  isDarkTheme: Boolean,
) {
  val navController = rememberNavController()
  val navBackStackEntry by navController.currentBackStackEntryAsState()
  val currentDestination = navBackStackEntry?.destination
  val isSettingsScreen = currentDestination?.route == SETTINGS_ROUTE

  Scaffold(
    modifier = Modifier.fillMaxSize(),
    contentWindowInsets =
      if (isSettingsScreen) WindowInsets(0, 0, 0, 0) else ScaffoldDefaults.contentWindowInsets,
    topBar = {
      if (!isSettingsScreen) {
        TopAppBar(
          title = { Text(text = stringResource(R.string.app_name)) },
          actions = {
            IconButton(
              onClick = { navController.navigate(SETTINGS_ROUTE) { launchSingleTop = true } },
            ) {
              Icon(
                imageVector = Icons.Rounded.Settings,
                contentDescription = stringResource(R.string.settings),
              )
            }
          },
        )
      }
    },
    bottomBar = {
      if (!isSettingsScreen) {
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
      }
    },
  ) { innerPadding ->
    NavHost(
      navController = navController,
      startDestination = AppDestination.Scrambler.route,
      modifier = Modifier.fillMaxSize(),
    ) {
      composable(route = AppDestination.Scrambler.route) {
        val scramblerViewModel: ScramblerViewModel = viewModel(factory = scramblerViewModelFactory)
        ScramblerScreen(
          viewModel = scramblerViewModel,
          isDarkTheme = isDarkTheme,
          modifier = Modifier.padding(innerPadding),
        )
      }
      composable(route = AppDestination.Algorithms.route) {
        val algorithmsViewModel: AlgorithmsViewModel =
          viewModel(factory = algorithmsViewModelFactory)
        AlgorithmsScreen(
          viewModel = algorithmsViewModel,
          isDarkTheme = isDarkTheme,
          modifier = Modifier.padding(innerPadding),
        )
      }
      composable(route = AppDestination.Timer.route) {
        PlaceholderScreen(
          title = stringResource(AppDestination.Timer.labelRes),
          subtitle = stringResource(R.string.timer_placeholder_subtitle),
          modifier = Modifier.padding(innerPadding),
        )
      }
      composable(route = SETTINGS_ROUTE) {
        val settingsViewModel: SettingsViewModel = viewModel(factory = settingsViewModelFactory)
        SettingsScreen(
          viewModel = settingsViewModel,
          onNavigateBack = { navController.popBackStack() },
        )
      }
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
