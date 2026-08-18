abstract final class ApiConstants {
  static const String baseUrl = String.fromEnvironment(
    'TASKFLOW_API_URL',
    defaultValue: 'http://localhost:3000/v1',
  );

  static const Duration connectTimeout = Duration(seconds: 15);
  static const Duration receiveTimeout = Duration(seconds: 30);
}
