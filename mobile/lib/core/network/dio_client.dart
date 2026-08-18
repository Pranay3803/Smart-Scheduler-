import 'package:dio/dio.dart';

import '../constants/api_constants.dart';
import '../storage/secure_storage.dart';
import 'api_interceptor.dart';

class DioClient {
  DioClient(SecureStorage secureStorage)
      : dio = Dio(
          BaseOptions(
            baseUrl: ApiConstants.baseUrl,
            connectTimeout: ApiConstants.connectTimeout,
            receiveTimeout: ApiConstants.receiveTimeout,
            headers: <String, String>{'Content-Type': 'application/json'},
          ),
        ) {
    dio.interceptors.add(ApiInterceptor(secureStorage));
  }

  final Dio dio;
}
