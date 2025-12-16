import { Card } from "@/components/ui/card"
import { Activity, Users, ShieldCheck, Building2, Settings } from "lucide-react"

export default function DashboardPage() {
  const stats = [
    {
      title: "Active Users",
      value: "2,847",
      change: "+12.5%",
      trend: "up",
      icon: Users,
      gradient: "from-blue-500 to-cyan-500",
    },
    {
      title: "Configured Roles",
      value: "18",
      change: "+3",
      trend: "up",
      icon: ShieldCheck,
      gradient: "from-purple-500 to-pink-500",
    },
    {
      title: "Connected Vendors",
      value: "42",
      change: "+8",
      trend: "up",
      icon: Building2,
      gradient: "from-green-500 to-emerald-500",
    },
    {
      title: "Global Parameters",
      value: "156",
      change: "+24",
      trend: "up",
      icon: Settings,
      gradient: "from-orange-500 to-red-500",
    },
  ]

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1 text-sm md:text-base">
          Monitor your IoT device management platform at a glance
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title} className="p-4 md:p-6 border-border">
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <p className="text-xs md:text-sm text-muted-foreground mb-1 truncate">{stat.title}</p>
                  <p className="text-2xl md:text-3xl font-bold text-foreground mb-2">{stat.value}</p>
                  <p className="text-xs md:text-sm text-green-600 font-medium truncate">
                    {stat.change} from last month
                  </p>
                </div>
                <div className={`p-2 md:p-3 rounded-lg bg-gradient-to-br ${stat.gradient} shrink-0`}>
                  <Icon className="h-5 w-5 md:h-6 md:w-6 text-white" />
                </div>
              </div>
            </Card>
          )
        })}
      </div>

      {/* Activity Overview */}
      <Card className="p-4 md:p-6 border-border">
        <div className="flex items-center gap-2 mb-4">
          <Activity className="h-5 w-5 text-muted-foreground" />
          <h2 className="text-lg font-semibold text-foreground">Recent Activity</h2>
        </div>
        <div className="space-y-4">
          {[
            {
              user: "Sarah Johnson",
              action: "created new role",
              target: "Device Administrator",
              time: "2 minutes ago",
            },
            { user: "Michael Chen", action: "updated vendor", target: "Acme IoT Systems", time: "15 minutes ago" },
            { user: "Emily Rodriguez", action: "added parameter", target: "Temperature Threshold", time: "1 hour ago" },
            { user: "David Kim", action: "deactivated user", target: "john.doe@example.com", time: "2 hours ago" },
          ].map((activity, i) => (
            <div key={i} className="flex items-center gap-4 py-3 border-b border-border last:border-0">
              <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                <span className="text-sm font-medium text-foreground">
                  {activity.user
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </span>
              </div>
              <div className="flex-1">
                <p className="text-sm text-foreground">
                  <span className="font-medium">{activity.user}</span> {activity.action}{" "}
                  <span className="font-medium text-primary">{activity.target}</span>
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">{activity.time}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
