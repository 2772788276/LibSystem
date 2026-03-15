export default {
  pages: [
    'pages/login/index',
    'pages/resources/index',
    'pages/orders/index',
    'pages/resource-detail/index',
    'pages/order-create/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#ffffff',
    navigationBarTitleText: '资源开放系统',
    navigationBarTextStyle: 'black'
  },
  tabBar: {
    color: '#666666',
    selectedColor: '#1677ff',
    backgroundColor: '#ffffff',
    borderStyle: 'black',
    list: [
      {
        pagePath: 'pages/resources/index',
        text: '资源'
      },
      {
        pagePath: 'pages/orders/index',
        text: '我的订单'
      }
    ]
  }
}
