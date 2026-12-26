import SwiftUI

struct OnboardingView: View {
    @EnvironmentObject var store: Store
    @EnvironmentObject var cal: CalendarService
    @State private var page = 0
    @State private var p = Profile()
    @State private var birth = Lunar.vnCalendar.date(from: DateComponents(year: 1990, month: 1, day: 1))!
    @State private var time = Lunar.vnCalendar.date(from: DateComponents(year: 2000, month: 1, day: 1, hour: 12))!
    @State private var notifDone = false

    var body: some View {
        VStack {
            TabView(selection: $page) {
                welcome.tag(0)
                profile.tag(1)
                permissions.tag(2)
            }
            .tabViewStyle(.page(indexDisplayMode: .always))
            .indexViewStyle(.page(backgroundDisplayMode: .always))
        }
        .background(Color.hBg.ignoresSafeArea())
    }

    var welcome: some View {
        VStack(spacing: 20) {
            Spacer()
            Image(systemName: "calendar.badge.clock").font(.system(size: 64)).foregroundStyle(Theme.accent)
            Text("Lịch Gọn").font(.largeTitle.bold())
            VStack(alignment: .leading, spacing: 14) {
                feature("calendar", "Gom lịch làm việc (Outlook) và lịch cá nhân (Google, iCloud) kèm âm lịch")
                feature("heart.text.square", "Nhắc ngày giỗ, lễ cúng, sinh nhật, kỷ niệm; nhắc rằm, mùng 1, lễ Tết và tiết khí")
                feature("sparkles", "Lưu ý ngày, tháng, năm theo Á Đông (tử vi, bát tự) và phương Tây (hoàng đạo, thần số học)")
                feature("lock.shield", "Dữ liệu chỉ nằm trên iPhone của bạn: không máy chủ, không tài khoản, không quảng cáo")
            }
            .padding(.horizontal, 28)
            Spacer()
            Button { withAnimation { page = 1 } } label: { Text("Bắt đầu").frame(maxWidth: .infinity) }
                .buttonStyle(HButtonStyle()).padding(.horizontal, 28)
            Spacer().frame(height: 50)
        }
    }

    func feature(_ icon: String, _ text: String) -> some View {
        HStack(alignment: .top, spacing: 14) {
            Image(systemName: icon).font(.title3).foregroundStyle(Theme.accent).frame(width: 28)
            Text(text).font(.body)
        }
    }

    var profile: some View {
        VStack(spacing: 0) {
            Text("Hồ sơ của bạn").font(.title2.bold()).padding(.top, 30)
            Text("Dùng để tính phần lưu ý, chỉ lưu trên máy. Có thể nhập sau.").font(.subheadline).foregroundStyle(.secondary)
            Form { ProfileFields(p: $p, birth: $birth, time: $time) }
                .scrollContentBackground(.hidden)
            HStack {
                Button("Để sau") { withAnimation { page = 2 } }.buttonStyle(.bordered)
                Spacer()
                Button("Lưu và tiếp tục") {
                    store.data.profile = ProfileFields.merged(p, birth, time)
                    withAnimation { page = 2 }
                }.buttonStyle(HButtonStyle())
            }
            .padding(.horizontal, 28).padding(.bottom, 50)
        }
    }

    var permissions: some View {
        VStack(spacing: 18) {
            Spacer()
            Text("Cho phép để app làm việc").font(.title2.bold())
            Card {
                Label("Đọc lịch trên iPhone", systemImage: "calendar").font(.headline)
                Text("Để hiện lịch Google, Outlook, iCloud mà bạn đã thêm trong Cài đặt iPhone. App không đăng nhập tài khoản của bạn.")
                    .font(.subheadline).foregroundStyle(.secondary)
                Button(cal.granted ? "Đã cho phép" : "Cho phép") { Task { await cal.request() } }
                    .buttonStyle(.bordered).disabled(cal.granted)
            }
            Card {
                Label("Thông báo nhắc nhở", systemImage: "bell.badge").font(.headline)
                Text("Để nhắc ngày nhớ, rằm, mùng 1 và lễ Tết đúng lúc. Thông báo được tạo ngay trên máy.").font(.subheadline).foregroundStyle(.secondary)
                Button(notifDone ? "Đã xong" : "Cho phép") { Task { _ = await Reminders.requestPermission(); notifDone = true } }
                    .buttonStyle(.bordered).disabled(notifDone)
            }
            Spacer()
            Button { store.data.settings.onboarded = true } label: { Text("Vào app").frame(maxWidth: .infinity) }
                .buttonStyle(HButtonStyle())
            Spacer().frame(height: 50)
        }
        .padding(.horizontal, 24)
    }
}
