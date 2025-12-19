<!DOCTYPE html>
<html>
<head>
    <title>Admin Dashboard</title>
    <meta name="csrf-token" content="{{ csrf_token() }}">
</head>
<body>
    <h1>Admin Dashboard</h1>

    <div id="dashboard-stats"></div>

    <script>
    fetch('/admin/dashboard')
      .then(res => res.json())
      .then(dashboardData => {
          console.log(dashboardData);

          // 🔔 Show password change alert
          if (dashboardData.show_password_alert) {
              const req = dashboardData.password_requests[0];
              if (confirm(`${req.name} requested a password change. Allow?`)) {
                  fetch(`/admin/password-requests/${req.id}/approve`, {
                      method: 'POST',
                      headers: {
                          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content'),
                          'Content-Type': 'application/json'
                      }
                  });
              } else {
                  fetch(`/admin/password-requests/${req.id}/deny`, {
                      method: 'POST',
                      headers: {
                          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content'),
                          'Content-Type': 'application/json'
                      }
                  });
              }
          }

          // You can render dashboard stats here
          document.getElementById('dashboard-stats').innerText = JSON.stringify(dashboardData, null, 2);
      });
    </script>
</body>
</html>
