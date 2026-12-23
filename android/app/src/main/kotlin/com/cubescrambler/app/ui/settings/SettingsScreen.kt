package com.cubescrambler.app.ui.settings

import android.content.ActivityNotFoundException
import androidx.annotation.StringRes
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.calculateEndPadding
import androidx.compose.foundation.layout.calculateStartPadding
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.automirrored.rounded.OpenInNew
import androidx.compose.material.icons.rounded.Code
import androidx.compose.material.icons.rounded.DarkMode
import androidx.compose.material.icons.rounded.LightMode
import androidx.compose.material.icons.rounded.Monitor
import androidx.compose.material.icons.rounded.RestartAlt
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SegmentedButton
import androidx.compose.material3.SegmentedButtonDefaults
import androidx.compose.material3.SingleChoiceSegmentedButtonRow
import androidx.compose.material3.SnackbarDuration
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.SnackbarResult
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.cubescrambler.app.BuildConfig
import com.cubescrambler.app.R
import com.cubescrambler.app.data.AppSettings
import com.cubescrambler.app.ui.components.ScaleSettingRow
import com.cubescrambler.app.ui.theme.ThemeMode
import kotlinx.coroutines.flow.collectLatest

private const val GITHUB_REPO_URL = "https://github.com/denversc/cube-scrambler"

internal object SettingsTestTags {
  const val THEME_LIGHT: String = "settings_theme_light"
  const val THEME_DARK: String = "settings_theme_dark"
  const val THEME_AUTO: String = "settings_theme_auto"
  const val SCRAMBLER_MOVES_SCALE_PREFIX: String = "settings_scrambler_moves_scale"
  const val SCRAMBLER_CUBE_SCALE_PREFIX: String = "settings_scrambler_cube_scale"
  const val ALGORITHM_CUBE_SCALE_PREFIX: String = "settings_algorithm_cube_scale"
  const val ALGORITHM_TEXT_SCALE_PREFIX: String = "settings_algorithm_text_scale"
  const val RESET_DEFAULTS_BUTTON: String = "settings_reset_defaults"
  const val GITHUB_LINK_ROW: String = "settings_github_link"

  fun themeOptionTag(mode: ThemeMode): String =
    when (mode) {
      ThemeMode.LIGHT -> THEME_LIGHT
      ThemeMode.DARK -> THEME_DARK
      ThemeMode.SYSTEM -> THEME_AUTO
    }
}

private data class ThemeOption(
  val mode: ThemeMode,
  @param:StringRes val labelRes: Int,
  val icon: ImageVector,
)

private val THEME_OPTIONS: List<ThemeOption> =
  listOf(
    ThemeOption(
      mode = ThemeMode.LIGHT,
      labelRes = R.string.settings_theme_light,
      icon = Icons.Rounded.LightMode,
    ),
    ThemeOption(
      mode = ThemeMode.DARK,
      labelRes = R.string.settings_theme_dark,
      icon = Icons.Rounded.DarkMode,
    ),
    ThemeOption(
      mode = ThemeMode.SYSTEM,
      labelRes = R.string.settings_theme_auto,
      icon = Icons.Rounded.Monitor,
    ),
  )

@Composable
fun SettingsScreen(
  viewModel: SettingsViewModel,
  onNavigateBack: () -> Unit,
  modifier: Modifier = Modifier,
) {
  val settings by viewModel.settings.collectAsStateWithLifecycle()
  val snackbarHostState = remember { SnackbarHostState() }
  val resetMessage = stringResource(R.string.settings_reset_snackbar_message)
  val undoLabel = stringResource(R.string.settings_reset_snackbar_undo)

  LaunchedEffect(viewModel, snackbarHostState, resetMessage, undoLabel) {
    viewModel.events.collectLatest { event ->
      when (event) {
        SettingsEvent.ShowResetUndoSnackbar -> {
          snackbarHostState.currentSnackbarData?.dismiss()
          val result =
            snackbarHostState.showSnackbar(
              message = resetMessage,
              actionLabel = undoLabel,
              duration = SnackbarDuration.Long,
            )
          if (result == SnackbarResult.ActionPerformed) {
            viewModel.undoReset()
          }
        }
      }
    }
  }

  SettingsScreenContent(
    settings = settings,
    onThemeModeSelected = viewModel::setThemeMode,
    onScramblerTextScaleChanged = viewModel::setScramblerTextScale,
    onScramblerCubeScaleChanged = viewModel::setScramblerCubeScale,
    onAlgorithmCubeScaleChanged = viewModel::setAlgorithmCubeScale,
    onAlgorithmTextScaleChanged = viewModel::setAlgorithmTextScale,
    onResetToDefaults = viewModel::resetToDefaults,
    onNavigateBack = onNavigateBack,
    modifier = modifier,
    snackbarHostState = snackbarHostState,
  )
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SettingsScreenContent(
  settings: AppSettings,
  onThemeModeSelected: (ThemeMode) -> Unit,
  onScramblerTextScaleChanged: (Int) -> Unit,
  onScramblerCubeScaleChanged: (Int) -> Unit,
  onAlgorithmCubeScaleChanged: (Int) -> Unit,
  onAlgorithmTextScaleChanged: (Int) -> Unit,
  onResetToDefaults: () -> Unit,
  onNavigateBack: () -> Unit,
  modifier: Modifier = Modifier,
  snackbarHostState: SnackbarHostState = remember { SnackbarHostState() },
) {
  val uriHandler = LocalUriHandler.current
  val layoutDirection = LocalLayoutDirection.current

  Scaffold(
    modifier = modifier.fillMaxSize(),
    topBar = {
      TopAppBar(
        title = { Text(text = stringResource(R.string.settings)) },
        navigationIcon = {
          IconButton(onClick = onNavigateBack) {
            Icon(
              imageVector = Icons.AutoMirrored.Rounded.ArrowBack,
              contentDescription = stringResource(R.string.navigate_back),
            )
          }
        },
      )
    },
    snackbarHost = { SnackbarHost(hostState = snackbarHostState) },
  ) { innerPadding ->
    Column(
      modifier =
        Modifier.fillMaxSize()
          .padding(
            top = innerPadding.calculateTopPadding(),
            start = innerPadding.calculateStartPadding(layoutDirection),
            end = innerPadding.calculateEndPadding(layoutDirection),
          )
          .verticalScroll(rememberScrollState())
          .padding(
            start = 16.dp,
            end = 16.dp,
            top = 12.dp,
            bottom = 12.dp + innerPadding.calculateBottomPadding(),
          ),
      verticalArrangement = Arrangement.spacedBy(24.dp),
    ) {
      Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text(
          text = stringResource(R.string.settings_section_appearance),
          style = MaterialTheme.typography.titleSmall,
          color = MaterialTheme.colorScheme.primary,
        )
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
          Text(
            text = stringResource(R.string.settings_theme_label),
            style = MaterialTheme.typography.bodyLarge,
          )
          SingleChoiceSegmentedButtonRow(modifier = Modifier.fillMaxWidth()) {
            THEME_OPTIONS.forEachIndexed { index, option ->
              SegmentedButton(
                shape =
                  SegmentedButtonDefaults.itemShape(index = index, count = THEME_OPTIONS.size),
                onClick = { onThemeModeSelected(option.mode) },
                selected = settings.themeMode == option.mode,
                icon = {
                  Icon(
                    imageVector = option.icon,
                    contentDescription = null,
                    modifier = Modifier.size(SegmentedButtonDefaults.IconSize),
                  )
                },
                modifier = Modifier.testTag(SettingsTestTags.themeOptionTag(option.mode)),
              ) {
                Text(text = stringResource(option.labelRes), maxLines = 1)
              }
            }
          }
        }
      }

      HorizontalDivider()

      Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text(
          text = stringResource(R.string.settings_section_scrambler),
          style = MaterialTheme.typography.titleSmall,
          color = MaterialTheme.colorScheme.primary,
        )
        ScaleSettingRow(
          label = stringResource(R.string.settings_scrambler_moves_label),
          value = settings.scramblerTextScale,
          onValueChange = onScramblerTextScaleChanged,
          testTagPrefix = SettingsTestTags.SCRAMBLER_MOVES_SCALE_PREFIX,
        )
        ScaleSettingRow(
          label = stringResource(R.string.settings_scrambler_cube_label),
          value = settings.scramblerCubeScale,
          onValueChange = onScramblerCubeScaleChanged,
          testTagPrefix = SettingsTestTags.SCRAMBLER_CUBE_SCALE_PREFIX,
        )
      }

      HorizontalDivider()

      Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text(
          text = stringResource(R.string.settings_section_algorithms),
          style = MaterialTheme.typography.titleSmall,
          color = MaterialTheme.colorScheme.primary,
        )
        ScaleSettingRow(
          label = stringResource(R.string.settings_algorithm_cube_scale),
          value = settings.algorithmCubeScale,
          onValueChange = onAlgorithmCubeScaleChanged,
          testTagPrefix = SettingsTestTags.ALGORITHM_CUBE_SCALE_PREFIX,
        )
        ScaleSettingRow(
          label = stringResource(R.string.settings_algorithm_text_scale),
          value = settings.algorithmTextScale,
          onValueChange = onAlgorithmTextScaleChanged,
          testTagPrefix = SettingsTestTags.ALGORITHM_TEXT_SCALE_PREFIX,
        )
      }

      HorizontalDivider()

      OutlinedButton(
        onClick = onResetToDefaults,
        modifier = Modifier.fillMaxWidth().testTag(SettingsTestTags.RESET_DEFAULTS_BUTTON),
      ) {
        Icon(
          imageVector = Icons.Rounded.RestartAlt,
          contentDescription = null,
          modifier = Modifier.size(ButtonDefaults.IconSize),
        )
        Spacer(modifier = Modifier.size(ButtonDefaults.IconSpacing))
        Text(text = stringResource(R.string.settings_reset_defaults))
      }

      Text(
        text = stringResource(R.string.settings_more_controls_soon),
        style = MaterialTheme.typography.bodyMedium,
        color = MaterialTheme.colorScheme.onSurfaceVariant,
      )

      HorizontalDivider()

      Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text(
          text = stringResource(R.string.settings_section_about),
          style = MaterialTheme.typography.titleSmall,
          color = MaterialTheme.colorScheme.primary,
        )
        Text(
          text = stringResource(R.string.version_label, BuildConfig.VERSION_NAME),
          style = MaterialTheme.typography.bodyLarge,
          color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
        Row(
          modifier =
            Modifier.fillMaxWidth()
              .heightIn(min = 48.dp)
              .clip(MaterialTheme.shapes.small)
              .clickable(role = Role.Button) {
                try {
                  uriHandler.openUri(GITHUB_REPO_URL)
                } catch (_: IllegalArgumentException) {
                  // AndroidUriHandler rethrows ActivityNotFoundException as
                  // IllegalArgumentException.
                } catch (_: ActivityNotFoundException) {
                  // Ignore when no browser or activity is available to handle the URL.
                }
              }
              .padding(vertical = 8.dp)
              .testTag(SettingsTestTags.GITHUB_LINK_ROW),
          verticalAlignment = Alignment.CenterVertically,
          horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
          Icon(
            imageVector = Icons.Rounded.Code,
            contentDescription = null,
            tint = MaterialTheme.colorScheme.onSurfaceVariant,
          )
          Column(modifier = Modifier.weight(1f)) {
            Text(
              text = stringResource(R.string.settings_about_github_title),
              style = MaterialTheme.typography.bodyLarge,
            )
            Text(
              text = stringResource(R.string.settings_about_github_subtitle),
              style = MaterialTheme.typography.bodyMedium,
              color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
          }
          Icon(
            imageVector = Icons.AutoMirrored.Rounded.OpenInNew,
            contentDescription = null,
            tint = MaterialTheme.colorScheme.onSurfaceVariant,
          )
        }
      }
    }
  }
}
