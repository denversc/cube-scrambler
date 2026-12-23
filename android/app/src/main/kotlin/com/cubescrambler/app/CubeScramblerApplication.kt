package com.cubescrambler.app

import android.app.Application

/**
 * Manual dependency injection container for app-scoped services and repositories.
 */
class AppContainer(
    @Suppress("unused") val application: Application,
)

class CubeScramblerApplication : Application() {
    lateinit var appContainer: AppContainer
        private set

    override fun onCreate() {
        super.onCreate()
        appContainer = AppContainer(this)
    }
}
