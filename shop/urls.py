from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    ShopViewSet,
    ItemViewSet,
    PurchaseViewSet,
    SaleViewSet,
    MarketPriceObservationViewSet,
    PriceSuggestionViewSet,
    DashboardSummaryView,
)

router = DefaultRouter()
router.register(r'shops', ShopViewSet, basename='shop')
router.register(r'items', ItemViewSet, basename='item')
router.register(r'purchases', PurchaseViewSet, basename='purchase')
router.register(r'sales', SaleViewSet, basename='sale')
router.register(r'market-prices', MarketPriceObservationViewSet, basename='market-price')
router.register(r'price-suggestions', PriceSuggestionViewSet, basename='price-suggestion')

urlpatterns = [
    path('dashboard/summary/', DashboardSummaryView.as_view(), name='dashboard-summary'),
    path('', include(router.urls)),
]
