import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import Dashboard from "./Dashboard";
import { trpc } from "@/lib/trpc";

// Mock the trpc hooks
vi.mock("@/lib/trpc", () => ({
  trpc: {
    projects: {
      list: {
        useQuery: vi.fn(),
      },
      create: {
        useMutation: vi.fn(),
      },
      delete: {
        useMutation: vi.fn(),
      },
    },
  },
}));

// Mock the useAuth hook
vi.mock("@/_core/hooks/useAuth", () => ({
  useAuth: () => ({
    user: { id: 1, name: "Test User", email: "test@example.com" },
    isAuthenticated: true,
    loading: false,
    logout: vi.fn(),
  }),
}));

describe("Dashboard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should render the dashboard header with user greeting", async () => {
    const mockProjects = [
      {
        id: "1",
        name: "Test Project",
        description: "A test project",
        status: "draft",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        thumbnail_url: null,
        user_id: "user-1",
        metadata: {},
      },
    ];

    vi.mocked(trpc.projects.list.useQuery).mockReturnValue({
      data: mockProjects,
      isLoading: false,
      error: null,
      refetch: vi.fn(),
    } as any);

    render(<Dashboard />);

    await waitFor(() => {
      expect(screen.getByText(/My Projects/i)).toBeInTheDocument();
      expect(screen.getByText(/Welcome back, Test User/i)).toBeInTheDocument();
    });
  });

  it("should display loading state while fetching projects", () => {
    vi.mocked(trpc.projects.list.useQuery).mockReturnValue({
      data: undefined,
      isLoading: true,
      error: null,
      refetch: vi.fn(),
    } as any);

    render(<Dashboard />);

    expect(screen.getByRole("status", { hidden: true })).toBeInTheDocument();
  });

  it("should display empty state when no projects exist", async () => {
    vi.mocked(trpc.projects.list.useQuery).mockReturnValue({
      data: [],
      isLoading: false,
      error: null,
      refetch: vi.fn(),
    } as any);

    render(<Dashboard />);

    await waitFor(() => {
      expect(screen.getByText(/No Projects Yet/i)).toBeInTheDocument();
      expect(
        screen.getByText(/Create your first AI Studio project/i)
      ).toBeInTheDocument();
    });
  });

  it("should render project cards with correct information", async () => {
    const mockProjects = [
      {
        id: "1",
        name: "Epic Mountain Journey",
        description: "A cinematic mountain landscape",
        status: "in_progress",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        thumbnail_url: null,
        user_id: "user-1",
        metadata: {},
      },
    ];

    vi.mocked(trpc.projects.list.useQuery).mockReturnValue({
      data: mockProjects,
      isLoading: false,
      error: null,
      refetch: vi.fn(),
    } as any);

    render(<Dashboard />);

    await waitFor(() => {
      expect(screen.getByText("Epic Mountain Journey")).toBeInTheDocument();
      expect(
        screen.getByText("A cinematic mountain landscape")
      ).toBeInTheDocument();
      expect(screen.getByText(/IN_PROGRESS/i)).toBeInTheDocument();
    });
  });

  it("should open create project dialog when New Project button is clicked", async () => {
    vi.mocked(trpc.projects.list.useQuery).mockReturnValue({
      data: [],
      isLoading: false,
      error: null,
      refetch: vi.fn(),
    } as any);

    render(<Dashboard />);

    const newProjectButton = screen.getByText(/New Project/i);
    fireEvent.click(newProjectButton);

    await waitFor(() => {
      expect(screen.getByText(/Create New Project/i)).toBeInTheDocument();
      expect(
        screen.getByPlaceholderText(/e.g., Epic Mountain Journey/i)
      ).toBeInTheDocument();
    });
  });

  it("should show sign in message when user is not authenticated", () => {
    vi.mocked(require("@/_core/hooks/useAuth").useAuth).mockReturnValue({
      user: null,
      isAuthenticated: false,
      loading: false,
      logout: vi.fn(),
    });

    vi.mocked(trpc.projects.list.useQuery).mockReturnValue({
      data: undefined,
      isLoading: false,
      error: null,
      refetch: vi.fn(),
    } as any);

    render(<Dashboard />);

    expect(screen.getByText(/Sign In Required/i)).toBeInTheDocument();
  });
});
