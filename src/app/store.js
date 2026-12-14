import { configureStore } from "@reduxjs/toolkit";
import {cryptoApi} from "../services/cryptoApi";
import { newsApi } from "../services/newsApi";
import { exchangesApi } from "../services/exchangesApi";
import { rankHistoryApi } from "../services/rankHistoryApi";

export default configureStore({
    reducer:{
        [cryptoApi.reducerPath]:cryptoApi.reducer,
        [newsApi.reducerPath]:newsApi.reducer,
        [exchangesApi.reducerPath]:exchangesApi.reducer,
        [rankHistoryApi.reducerPath]:rankHistoryApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware().concat([cryptoApi.middleware,newsApi.middleware,exchangesApi.middleware,rankHistoryApi.middleware]),

});
