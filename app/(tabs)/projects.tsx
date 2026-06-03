import { StyleSheet, ScrollView, Platform } from 'react-native';
import { ThemedView } from '@/components/ThemedView';
import { ThemedText } from '@/components/ThemedText';
import { useColorScheme } from '@/hooks/useColorScheme';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { useUser } from '../../contexts/UserContext';

type Project = {
  id: number;
  occurrence: number;
  final_mark: number;
  status: string;
  "validated?": boolean;
  current_team_id: number;
  project: {
    id: number;
    name: string;
    slug: string;
    parent_id: number | null;
  };
  cursus_ids: number[];
  marked_at: string;
  marked: boolean;
  retriable_at: string;
  created_at: string;
  updated_at: string;
};

const ProjectCard = ({ project, cursus }: { project: Project, cursus: any }) => {
  const colorScheme = useColorScheme();
  const isValidated = project["validated?"];
  const isInProgress = project.status === 'in_progress';
  const isWaitingForCorrection = project.status === 'waiting_for_correction';
  const isPending = isInProgress || isWaitingForCorrection;

  const statusIcon = isPending
    ? 'clock.circle.fill'
    : isValidated
      ? 'checkmark.circle.fill'
      : 'xmark.circle.fill';
  const statusColor = isPending ? '#FFD700' : isValidated ? '#30D158' : '#FF453A';
  const statusLabel = isInProgress
    ? 'In progress'
    : isWaitingForCorrection
      ? 'Waiting for correction'
      : isValidated
        ? 'Validated'
        : 'Failed';

  if (project.cursus_ids[0] !== cursus.cursus_id) {
    return null; // Skip rendering if the project is not in the current cursus
  }

  return (
    <ThemedView
      style={[
        styles.projectCard,
        {
          backgroundColor: colorScheme === 'dark' ? '#1C1C1E' : '#FFFFFF',
          shadowColor: colorScheme === 'dark' ? '#000' : '#000',
        }
      ]}
    >
      <ThemedView style={[styles.projectHeader,
      {
        backgroundColor: colorScheme === 'dark' ? '#1C1C1E' : '#FFFFFF',
      }
      ]}>
        <ThemedText style={styles.projectName}>{project.project.name}</ThemedText>
        <ThemedView style={[styles.statusContainer,
        {
          backgroundColor: colorScheme === 'dark' ? '#1C1C1E' : '#FFFFFF',
        }
        ]}>
          <IconSymbol
            size={20}
            name={statusIcon}
            color={statusColor}
          />
          <ThemedText
            style={[
              styles.statusText,
              { color: statusColor }
            ]}
          >
            {statusLabel}
          </ThemedText>
        </ThemedView>
      </ThemedView>

      <ThemedView style={[styles.markContainer,
      {
        backgroundColor: colorScheme === 'dark' ? '#1C1C1E' : '#FFFFFF',
      }
      ]}>
        <ThemedText style={styles.markLabel}>Final Mark:</ThemedText>
        <ThemedView
          style={[
            styles.markBadge,
            {
              backgroundColor: isPending
                ? (colorScheme === 'dark' ? '#FFD700' : '#FFCC00')
                : isValidated
                  ? (colorScheme === 'dark' ? '#30D158' : '#34C759')
                  : (colorScheme === 'dark' ? '#FF453A' : '#FF3B30'),
            }
          ]}
        >
          <ThemedText style={[styles.markText, isPending && styles.markTextPending]}>
            {project.final_mark ?? '—'}
          </ThemedText>
        </ThemedView>
      </ThemedView>
    </ThemedView>
  );
};

export default function TabTwoScreen() {
  const { user, cursus } = useUser();
  const colorScheme = useColorScheme();

  // Get projects from user data
  const getProjects = (): Project[] => {
    if (!user || !user.projects_users) return [];
    return user.projects_users;
  };

  const projects = getProjects();

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="title" style={styles.headerTitle}>
          Projects
        </ThemedText>
      </ThemedView>

      <ScrollView
        style={styles.contentContainer}
        contentContainerStyle={styles.scrollContentContainer}
        showsVerticalScrollIndicator={false}
      >
        {projects.length > 0 ? (
          projects.map((project) => (
            <ProjectCard key={project.id} project={project} cursus={cursus} />
          ))
        ) : (
          <ThemedView style={styles.emptyContainer}>
            <IconSymbol
              size={60}
              name="folder"
              color={colorScheme === 'dark' ? '#8E8E93' : '#8E8E93'}
            />
            <ThemedText style={styles.emptyText}>No projects found</ThemedText>
          </ThemedView>
        )}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 34,
    fontWeight: 'bold',
  },
  contentContainer: {
    flex: 1,
  },
  scrollContentContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 100,
  },
  projectCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    ...Platform.select({
      ios: {
        shadowOffset: {
          width: 0,
          height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  projectHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  projectName: {
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
    marginRight: 12,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  markContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  markLabel: {
    fontSize: 16,
    fontWeight: '500',
  },
  markBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  markText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  markTextPending: {
    color: '#000000',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyText: {
    fontSize: 18,
    opacity: 0.6,
    marginTop: 16,
    textAlign: 'center',
  },
});
