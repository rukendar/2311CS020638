import React, { useState, useEffect } from 'react';
import { 
  Box, Card, CardContent, Typography, Select, MenuItem, 
  FormControl, InputLabel, Container, Chip, Badge, Button 
} from '@mui/material';

export default function NotificationDashboard() {
  const [notifications, setNotifications] = useState([]);
  const [filterType, setFilterType] = useState('All');
  const [page, setPage] = useState(1);
  const limit = 10; // 
  
  const [viewedIds, setViewedIds] = useState(new Set());

  useEffect(() => {
    fetchNotifications();
  }, [filterType, page]);

  const fetchNotifications = async () => {
    try {
      let url = `http://4.224.186.213/evaluation-service/notifications?limit=${limit}&page=${page}`;
      if (filterType !== 'All') {
        url += `&notification_type=${filterType}`;
      }

      const response = await fetch(url, {
        headers: {
        }
      });
      
      const data = await response.json();
      if (data.notifications) {
        setNotifications(data.notifications);
      }
    } catch (error) {
      console.error("Failed to fetch notifications", error);
    }
  };

  const markAsViewed = (id) => {
    setViewedIds(prev => new Set(prev).add(id));
  };

  const handleFilterChange = (event) => {
    setFilterType(event.target.value);
    setPage(1); 
  };

  const getTypeColor = (type) => {
    switch(type) {
      case 'Placement': return 'success';
      case 'Result': return 'primary';
      case 'Event': return 'warning';
      default: return 'default';
    }
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        Campus Notifications
      </Typography>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <FormControl sx={{ minWidth: 200 }}>
          <InputLabel>Filter by Type</InputLabel>
          <Select
            value={filterType}
            label="Filter by Type"
            onChange={handleFilterChange}
          >
            <MenuItem value="All">All Notifications</MenuItem>
            <MenuItem value="Placement">Placements</MenuItem>
            <MenuItem value="Result">Results</MenuItem>
            <MenuItem value="Event">Events</MenuItem>
          </Select>
        </FormControl>

        <Box>
          <Button disabled={page === 1} onClick={() => setPage(page - 1)}>Prev Page</Button>
          <Typography component="span" sx={{ mx: 2 }}>Page {page}</Typography>
          <Button onClick={() => setPage(page + 1)}>Next Page</Button>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {notifications.length === 0 ? (
          <Typography color="text.secondary">No notifications found.</Typography>
        ) : (
          notifications.map((notif) => {
            const isViewed = viewedIds.has(notif.ID);

            return (
              <Card 
                key={notif.ID} 
                onClick={() => markAsViewed(notif.ID)}
                sx={{ 
                  cursor: 'pointer',
                  backgroundColor: isViewed ? 'background.paper' : '#f0f7ff',
                  opacity: isViewed ? 0.7 : 1,
                  transition: '0.2s',
                  '&:hover': { boxShadow: 3 }
                }}
              >
                <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1, gap: 1 }}>
                      
                      {!isViewed && <Badge color="error" variant="dot" />}
                      <Chip 
                        label={notif.Type} 
                        color={getTypeColor(notif.Type)} 
                        size="small" 
                      />
                    </Box>
                    <Typography variant="h6">{notif.Message}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {notif.Timestamp}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            );
          })
        )}
      </Box>
    </Container>
  );
}