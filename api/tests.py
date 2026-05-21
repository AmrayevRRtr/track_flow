from django.contrib.auth.models import User
from rest_framework.test import APITestCase


class HealthApiTests(APITestCase):
    def test_health_returns_ok(self):
        response = self.client.get('/api/health/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()['status'], 'ok')


class RegisterApiTests(APITestCase):
    def test_register_returns_jwt_and_user(self):
        response = self.client.post(
            '/api/register/',
            {
                'username': 'alice',
                'email': 'alice@example.com',
                'password': 'secret12',
            },
            format='json',
        )
        self.assertEqual(response.status_code, 201)
        body = response.json()
        self.assertIn('access', body)
        self.assertIn('refresh', body)
        self.assertEqual(body['user']['username'], 'alice')
        self.assertTrue(User.objects.filter(username='alice').exists())
