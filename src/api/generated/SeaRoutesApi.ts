/* eslint-disable */
/* tslint:disable */
// @ts-nocheck
/*
 * ---------------------------------------------------------------
 * ## THIS FILE WAS GENERATED VIA SWAGGER-TYPESCRIPT-API        ##
 * ##                                                           ##
 * ## AUTHOR: acacode                                           ##
 * ## SOURCE: https://github.com/acacode/swagger-typescript-api ##
 * ---------------------------------------------------------------
 */

export interface InternalAppHandlerAuthRequest {
  login?: string;
  password?: string;
}

export interface InternalAppHandlerAuthResponse {
  access_token?: string;
  expires_in?: number;
  login?: string;
  token_type?: string;
  user_id?: number;
}

export interface InternalAppHandlerPublishSeaRouteRequest {
  average_port_delay_hours?: number;
  description?: string;
  distance_nautical_miles?: number;
}

export interface InternalAppHandlerRegisterUserRequest {
  login?: string;
  password?: string;
}

export interface InternalAppHandlerSeaRouteLikeRequest {
  value?: number;
}

export interface SeaRoutesInternalAppSerializerFeedSeaRoute {
  average_port_delay_hours?: number;
  description?: string;
  distance_nautical_miles?: number;
  id?: number;
  image?: string;
  is_creator?: number;
  is_liked?: number;
  likes_count?: number;
  name?: string;
  video?: string;
}

export interface SeaRoutesInternalAppSerializerSeaRoute {
  average_port_delay_hours?: number;
  description?: string;
  distance_nautical_miles?: number;
  id?: number;
  image?: string;
  is_creator?: number;
  likes_count?: number;
  name?: string;
  video?: string;
}

export interface SeaRoutesInternalAppSerializerUser {
  id?: number;
  login?: string;
}

import type {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  HeadersDefaults,
  ResponseType,
} from "axios";
import axios from "axios";

export type QueryParamsType = Record<string | number, any>;

export interface FullRequestParams
  extends Omit<AxiosRequestConfig, "data" | "params" | "url" | "responseType"> {
  /** set parameter to `true` for call `securityWorker` for this request */
  secure?: boolean;
  /** request path */
  path: string;
  /** content type of request body */
  type?: ContentType;
  /** query params */
  query?: QueryParamsType;
  /** format of response (i.e. response.json() -> format: "json") */
  format?: ResponseType;
  /** request body */
  body?: unknown;
}

export type RequestParams = Omit<
  FullRequestParams,
  "body" | "method" | "query" | "path"
>;

export interface ApiConfig<SecurityDataType = unknown>
  extends Omit<AxiosRequestConfig, "data" | "cancelToken"> {
  securityWorker?: (
    securityData: SecurityDataType | null,
  ) => Promise<AxiosRequestConfig | void> | AxiosRequestConfig | void;
  secure?: boolean;
  format?: ResponseType;
}

export enum ContentType {
  Json = "application/json",
  JsonApi = "application/vnd.api+json",
  FormData = "multipart/form-data",
  UrlEncoded = "application/x-www-form-urlencoded",
  Text = "text/plain",
}

export class HttpClient<SecurityDataType = unknown> {
  public instance: AxiosInstance;
  private securityData: SecurityDataType | null = null;
  private securityWorker?: ApiConfig<SecurityDataType>["securityWorker"];
  private secure?: boolean;
  private format?: ResponseType;

  constructor({
    securityWorker,
    secure,
    format,
    ...axiosConfig
  }: ApiConfig<SecurityDataType> = {}) {
    this.instance = axios.create({
      ...axiosConfig,
      baseURL: axiosConfig.baseURL || "http://localhost:8080/api",
    });
    this.secure = secure;
    this.format = format;
    this.securityWorker = securityWorker;
  }

  public setSecurityData = (data: SecurityDataType | null) => {
    this.securityData = data;
  };

  protected mergeRequestParams(
    params1: AxiosRequestConfig,
    params2?: AxiosRequestConfig,
  ): AxiosRequestConfig {
    const method = params1.method || (params2 && params2.method);

    return {
      ...this.instance.defaults,
      ...params1,
      ...(params2 || {}),
      headers: {
        ...((method &&
          this.instance.defaults.headers[
            method.toLowerCase() as keyof HeadersDefaults
          ]) ||
          {}),
        ...(params1.headers || {}),
        ...((params2 && params2.headers) || {}),
      },
    };
  }

  protected stringifyFormItem(formItem: unknown) {
    if (typeof formItem === "object" && formItem !== null) {
      return JSON.stringify(formItem);
    } else {
      return `${formItem}`;
    }
  }

  protected createFormData(input: Record<string, unknown>): FormData {
    if (input instanceof FormData) {
      return input;
    }
    return Object.keys(input || {}).reduce((formData, key) => {
      const property = input[key];
      const propertyContent: any[] =
        property instanceof Array ? property : [property];

      for (const formItem of propertyContent) {
        const isFileType = formItem instanceof Blob || formItem instanceof File;
        formData.append(
          key,
          isFileType ? formItem : this.stringifyFormItem(formItem),
        );
      }

      return formData;
    }, new FormData());
  }

  public request = async <T = any, _E = any>({
    secure,
    path,
    type,
    query,
    format,
    body,
    ...params
  }: FullRequestParams): Promise<AxiosResponse<T>> => {
    const secureParams =
      ((typeof secure === "boolean" ? secure : this.secure) &&
        this.securityWorker &&
        (await this.securityWorker(this.securityData))) ||
      {};
    const requestParams = this.mergeRequestParams(params, secureParams);
    const responseFormat = format || this.format || undefined;

    if (
      type === ContentType.FormData &&
      body &&
      body !== null &&
      typeof body === "object"
    ) {
      body = this.createFormData(body as Record<string, unknown>);
    }

    if (
      type === ContentType.Text &&
      body &&
      body !== null &&
      typeof body !== "string"
    ) {
      body = JSON.stringify(body);
    }

    return this.instance.request({
      ...requestParams,
      headers: {
        ...(requestParams.headers || {}),
        ...(type ? { "Content-Type": type } : {}),
      },
      params: query,
      responseType: responseFormat,
      data: body,
      url: path,
    });
  };
}

/**
 * @title Sea Routes API
 * @version 1.0
 * @baseUrl http://localhost:8080/api
 * @contact
 *
 * API сервиса морских маршрутов Sea Routes
 * Регистрация, аутентификация, маршруты, публикация и лайки.
 */
export class Api<
  SecurityDataType extends unknown,
> extends HttpClient<SecurityDataType> {
  seaRoutes = {
    /**
     * @description Возвращает опубликованные маршруты с фильтрацией по расстоянию
     *
     * @tags SeaRoutes
     * @name GetSeaRoutes
     * @summary Получение списка морских маршрутов
     * @request GET:/sea-routes
     */
    getSeaRoutes: (
      query?: {
        /** Минимальное расстояние */
        min_distance_nautical_miles?: number;
        /** Максимальное расстояние */
        max_distance_nautical_miles?: number;
      },
      params: RequestParams = {},
    ) =>
      this.request<SeaRoutesInternalAppSerializerSeaRoute[], void>({
        path: `/sea-routes`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),

    /**
     * @description Создание маршрута с фотографией и видео
     *
     * @tags SeaRoutes
     * @name CreateSeaRouteDraft
     * @summary Создание черновика морского маршрута
     * @request POST:/sea-routes
     * @secure
     */
    createSeaRouteDraft: (
      data: {
        /** Название маршрута */
        name: string;
        /**
         * Фотография маршрута
         * @format binary
         */
        image: File;
        /**
         * Видео маршрута
         * @format binary
         */
        video: File;
      },
      params: RequestParams = {},
    ) =>
      this.request<SeaRoutesInternalAppSerializerSeaRoute, void>({
        path: `/sea-routes`,
        method: "POST",
        body: data,
        secure: true,
        type: ContentType.FormData,
        format: "json",
        ...params,
      }),

    /**
     * @description Получение черновика текущего пользователя
     *
     * @tags SeaRoutes
     * @name GetSeaRouteDraft
     * @summary Получение черновика морского маршрута
     * @request GET:/sea-routes/draft
     * @secure
     */
    getSeaRouteDraft: (params: RequestParams = {}) =>
      this.request<SeaRoutesInternalAppSerializerSeaRoute, void>({
        path: `/sea-routes/draft`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description Заполнение параметров и публикация черновика текущего пользователя
     *
     * @tags SeaRoutes
     * @name PublishSeaRoute
     * @summary Публикация морского маршрута
     * @request PUT:/sea-routes/draft
     * @secure
     */
    publishSeaRoute: (
      request: InternalAppHandlerPublishSeaRouteRequest,
      params: RequestParams = {},
    ) =>
      this.request<SeaRoutesInternalAppSerializerSeaRoute, void>({
        path: `/sea-routes/draft`,
        method: "PUT",
        body: request,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * @description Получение первого, выбранного или следующего опубликованного маршрута
     *
     * @tags SeaRoutes
     * @name GetSeaRouteFeed
     * @summary Получение ленты морских маршрутов
     * @request GET:/sea-routes/feed
     */
    getSeaRouteFeed: (
      query?: {
        /** ID текущего маршрута */
        sea_route_id?: number;
        /** Перейти к следующему маршруту */
        next?: boolean;
      },
      params: RequestParams = {},
    ) =>
      this.request<SeaRoutesInternalAppSerializerFeedSeaRoute, void>({
        path: `/sea-routes/feed`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),

    /**
     * @description Логическое удаление собственного маршрута
     *
     * @tags SeaRoutes
     * @name DeleteSeaRoute
     * @summary Удаление морского маршрута
     * @request DELETE:/sea-routes/{id}
     * @secure
     */
    deleteSeaRoute: (id: number, params: RequestParams = {}) =>
      this.request<void, void>({
        path: `/sea-routes/${id}`,
        method: "DELETE",
        secure: true,
        ...params,
      }),

    /**
     * @description Значение value=1 устанавливает лайк, value=0 отменяет
     *
     * @tags SeaRoutes
     * @name SetSeaRouteLike
     * @summary Установка или отмена лайка
     * @request POST:/sea-routes/{id}/likes
     * @secure
     */
    setSeaRouteLike: (
      id: number,
      request: InternalAppHandlerSeaRouteLikeRequest,
      params: RequestParams = {},
    ) =>
      this.request<SeaRoutesInternalAppSerializerSeaRoute, void>({
        path: `/sea-routes/${id}/likes`,
        method: "POST",
        body: request,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),
  };
}
