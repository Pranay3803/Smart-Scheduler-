import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import 'core/constants/route_constants.dart';
import 'core/theme/app_theme.dart';

final GoRouter appRouter = GoRouter(
  initialLocation: RouteConstants.dashboard,
  routes: <RouteBase>[
    GoRoute(
      path: RouteConstants.login,
      builder: (BuildContext context, GoRouterState state) => const _PlaceholderScreen(title: 'Login'),
    ),
    GoRoute(
      path: RouteConstants.dashboard,
      builder: (BuildContext context, GoRouterState state) => const _PlaceholderScreen(title: 'Dashboard'),
    ),
    GoRoute(
      path: RouteConstants.tasks,
      builder: (BuildContext context, GoRouterState state) => const _PlaceholderScreen(title: 'Tasks'),
    ),
    GoRoute(
      path: RouteConstants.notifications,
      builder: (BuildContext context, GoRouterState state) => const _PlaceholderScreen(title: 'Notifications'),
    ),
    GoRoute(
      path: RouteConstants.profile,
      builder: (BuildContext context, GoRouterState state) => const _PlaceholderScreen(title: 'Profile'),
    ),
    GoRoute(
      path: RouteConstants.admin,
      builder: (BuildContext context, GoRouterState state) => const _PlaceholderScreen(title: 'Admin'),
    ),
  ],
);

class TaskFlowApp extends StatelessWidget {
  const TaskFlowApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp.router(
      title: 'TaskFlow',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.light,
      routerConfig: appRouter,
    );
  }
}

class _PlaceholderScreen extends StatelessWidget {
  const _PlaceholderScreen({required this.title});

  final String title;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(title)),
      body: Center(
        child: Text(title, style: Theme.of(context).textTheme.headlineMedium),
      ),
    );
  }
}
