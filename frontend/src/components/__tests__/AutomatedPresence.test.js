import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import AutomatedPresence from '../src/components/AutomatedPresence';

// Mock axios
const mockAxios = {
  post: jest.fn()
};

jest.mock('axios', () => ({
  create: () => mockAxios,
  post: (url, data) => mockAxios.post(url, data)
}));

// Mock toast
jest.mock('sonner', () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn()
  }
}));

describe('AutomatedPresence Component', () => {
  const mockUser = {
    email: 'test@example.com',
    name: 'Test User',
    plan: 'pro'
  };

  const mockFreeUser = {
    email: 'free@example.com',
    name: 'Free User',
    plan: 'free'
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders correctly with pro user', () => {
    render(<AutomatedPresence user={mockUser} />);
    
    // Check that all tabs are present
    expect(screen.getByText('Schedule Automated Content')).toBeInTheDocument();
    expect(screen.getByText('Auto-Respond to Comments')).toBeInTheDocument();
    expect(screen.getByText('Share User-Generated Content')).toBeInTheDocument();
  });

  test('shows upgrade message for free users', () => {
    render(<AutomatedPresence user={mockFreeUser} />);
    
    expect(screen.getByText('Upgrade to Pro')).toBeInTheDocument();
    expect(screen.getByText('Automated social presence features require a Pro or Agency plan')).toBeInTheDocument();
  });

  test('handles schedule content for pro user', async () => {
    mockAxios.post.mockResolvedValue({
      data: {
        scheduled_posts: 25,
        days_covered: 7,
        platforms: ['instagram', 'twitter', 'linkedin', 'tiktok']
      }
    });

    render(<AutomatedPresence user={mockUser} />);
    
    // Switch to schedule tab if not already active
    const scheduleTab = screen.getByText('Schedule Automated Content');
    fireEvent.click(scheduleTab);
    
    // Click schedule button
    const scheduleButton = screen.getByText('Schedule Automated Content');
    fireEvent.click(scheduleButton);
    
    await waitFor(() => {
      expect(mockAxios.post).toHaveBeenCalledWith(
        'http://localhost:8000/api/automated/schedule',
        {
          days_ahead: 7,
          user_email: 'test@example.com'
        }
      );
    });
  });

  test('prevents scheduling for free user', () => {
    render(<AutomatedPresence user={mockFreeUser} />);
    
    const scheduleButton = screen.getByText('Schedule Automated Content');
    expect(scheduleButton).toBeDisabled();
    
    fireEvent.click(scheduleButton);
    
    expect(mockAxios.post).not.toHaveBeenCalled();
  });

  test('handles auto-respond to comments', async () => {
    mockAxios.post.mockResolvedValue({
      data: [
        {
          post_id: 'post1',
          platform: 'twitter',
          author: 'user1',
          content: 'Great post!',
          ai_response: 'Thank you for your comment!'
        }
      ]
    });

    render(<AutomatedPresence user={mockUser} />);
    
    // Switch to respond tab
    const respondTab = screen.getByText('Auto-Respond to Comments');
    fireEvent.click(respondTab);
    
    // Fill in comment
    const commentInput = screen.getByPlaceholderText('Comment Content');
    fireEvent.change(commentInput, { target: { value: 'Great post!' } });
    
    // Click generate responses button
    const respondButton = screen.getByText('Generate AI Responses');
    fireEvent.click(respondButton);
    
    await waitFor(() => {
      expect(mockAxios.post).toHaveBeenCalledWith(
        'http://localhost:8000/api/automated/respond',
        {
          comments: [
            expect.objectContaining({
              content: 'Great post!'
            })
          ],
          user_email: 'test@example.com'
        }
      );
    });
  });

  test('handles sharing user-generated content', async () => {
    mockAxios.post.mockResolvedValue({
      data: {
        scheduled_posts: 4,
        platforms: ['instagram', 'twitter', 'linkedin', 'tiktok']
      }
    });

    render(<AutomatedPresence user={mockUser} />);
    
    // Switch to share tab
    const shareTab = screen.getByText('Share User-Generated Content');
    fireEvent.click(shareTab);
    
    // Fill in UGC form
    const userNameInput = screen.getByPlaceholderText('User Name *');
    fireEvent.change(userNameInput, { target: { value: 'Test User' } });
    
    const contentInput = screen.getByPlaceholderText('User Content *');
    fireEvent.change(contentInput, { target: { value: 'This is amazing content!' } });
    
    // Click share button
    const shareButton = screen.getByText('Share Across Platforms');
    fireEvent.click(shareButton);
    
    await waitFor(() => {
      expect(mockAxios.post).toHaveBeenCalledWith(
        'http://localhost:8000/api/automated/share-ugc',
        expect.objectContaining({
          user_name: 'Test User',
          content: 'This is amazing content!',
          user_email: 'test@example.com'
        })
      );
    });
  });

  test('validates required fields for UGC sharing', async () => {
    render(<AutomatedPresence user={mockUser} />);
    
    // Switch to share tab
    const shareTab = screen.getByText('Share User-Generated Content');
    fireEvent.click(shareTab);
    
    // Try to submit without required fields
    const shareButton = screen.getByText('Share Across Platforms');
    fireEvent.click(shareButton);
    
    // Should show validation error
    await waitFor(() => {
      expect(mockAxios.post).not.toHaveBeenCalled();
    });
  });

  test('handles API errors gracefully', async () => {
    mockAxios.post.mockRejectedValue({
      response: {
        data: {
          detail: 'Test error message'
        }
      }
    });

    render(<AutomatedPresence user={mockUser} />);
    
    // Switch to schedule tab
    const scheduleTab = screen.getByText('Schedule Automated Content');
    fireEvent.click(scheduleTab);
    
    // Click schedule button
    const scheduleButton = screen.getByText('Schedule Automated Content');
    fireEvent.click(scheduleButton);
    
    await waitFor(() => {
      expect(mockAxios.post).toHaveBeenCalled();
    });
  });
});