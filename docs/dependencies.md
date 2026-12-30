# Зависимости и границы проверки

Срез на 30 декабря 2026 года. [BSD-3-Clause](../LICENSE) относится к проекту Code The Cats. У сторонних компонентов свои условия.

## Демо

- SDK 10.0.x выбирается через [global.json](../global.json), без предварительных версий. [Политика поддержки Microsoft](https://dotnet.microsoft.com/platform/support/policy/dotnet-core) относит .NET 10 и ASP.NET Core 10 к LTS до ноября 2028 года. Используйте последний патч линии 10.0. Лицензии исходников [runtime](https://github.com/dotnet/runtime/blob/main/LICENSE.TXT) и [ASP.NET Core](https://github.com/dotnet/aspnetcore/blob/main/LICENSE.txt) — MIT. Дистрибутив SDK и его сторонние компоненты не включены в проект.
- У Demo нет прямых NuGet-пакетов. Карта не использует сторонние тайлы, скрипты или шрифты. На странице нет платных запросов.
- Проверки используют [Node.js LTS](https://nodejs.org/en/about/previous-releases) и только для E2E [playwright-core 1.66.1](https://github.com/microsoft/playwright/blob/v1.66.1/LICENSE) (Apache-2.0, [lock-файл](../tests/package-lock.json)). Используется уже установленный Chrome на условиях его поставщика. Браузер и тестовые инструменты не распространяются с приложением.
- В CI версии [checkout](https://github.com/actions/checkout), [setup-dotnet](https://github.com/actions/setup-dotnet) и [setup-node](https://github.com/actions/setup-node) закреплены полными SHA. Исправления SDK, Node.js и браузера могут меняться в пределах среды CI.

## Историческая часть

Поддержка [.NET 7](https://dotnet.microsoft.com/platform/support/policy/dotnet-core) и [EF Core 7](https://learn.microsoft.com/ef/core/what-is-new/) завершилась 14 мая 2024 года. Сборка современным SDK не меняет целевую платформу. В списке остались предварительные версии Extensions и Serilog.Sinks.File, старые MVC и средства EF. Более новые версии есть у [SGP.NET](https://www.nuget.org/packages/SGP.NET), [NetTopologySuite](https://www.nuget.org/packages/NetTopologySuite) и [Quartz](https://www.nuget.org/packages/Quartz). Поддержка конкретных старых выпусков их авторами не подтверждена. Перед миграцией нужны отдельные проверки совместимости.

Ниже сведены уникальные прямые ссылки из [Web](../Web/Web.csproj), [CoreLibrary](../CoreLibrary/CoreLibrary.csproj) и [SatLib](../SatLib/SatLib.csproj). Имена ведут к карточкам соответствующих версий NuGet. Указаны заявленные там лицензии или лицензии по ссылке пакета. Для старого MVC использована [лицензия по ссылке из пакета](https://raw.githubusercontent.com/aspnet/AspNetCore/2.0.0/LICENSE.txt).

| Пакет | Версия | Лицензия |
| --- | --- | --- |
| [AppAny.Quartz.EntityFrameworkCore.Migrations](https://www.nuget.org/packages/AppAny.Quartz.EntityFrameworkCore.Migrations/0.4.0) | 0.4.0 | MIT |
| [AppAny.Quartz.EntityFrameworkCore.Migrations.MySql](https://www.nuget.org/packages/AppAny.Quartz.EntityFrameworkCore.Migrations.MySql/0.4.0) | 0.4.0 | [MIT](https://www.nuget.org/packages/AppAny.Quartz.EntityFrameworkCore.Migrations.MySql/0.4.0/License) |
| [BCrypt](https://www.nuget.org/packages/BCrypt/1.0.0) | 1.0.0 | Требуется проверка |
| [BCrypt.Net-Next](https://www.nuget.org/packages/BCrypt.Net-Next/4.0.3) | 4.0.3 | MIT |
| [Clave.Expressionify](https://www.nuget.org/packages/Clave.Expressionify/7.0.0-dotnet7.43) | 7.0.0-dotnet7.43 | MIT |
| [EFCore.CheckConstraints](https://www.nuget.org/packages/EFCore.CheckConstraints/7.0.2) | 7.0.2 | Apache-2.0 |
| [EntityFramework](https://www.nuget.org/packages/EntityFramework/6.4.4) | 6.4.4 | Apache-2.0 |
| [Microsoft.AspNetCore.Mvc](https://www.nuget.org/packages/Microsoft.AspNetCore.Mvc/2.2.0) | 2.2.0 | Apache-2.0 |
| [Microsoft.EntityFrameworkCore](https://www.nuget.org/packages/Microsoft.EntityFrameworkCore/7.0.13) | 7.0.13 | MIT |
| [Microsoft.EntityFrameworkCore.Abstractions](https://www.nuget.org/packages/Microsoft.EntityFrameworkCore.Abstractions/7.0.13) | 7.0.13 | MIT |
| [Microsoft.EntityFrameworkCore.Analyzers](https://www.nuget.org/packages/Microsoft.EntityFrameworkCore.Analyzers/7.0.13) | 7.0.13 | MIT |
| [Microsoft.EntityFrameworkCore.Design](https://www.nuget.org/packages/Microsoft.EntityFrameworkCore.Design/7.0.13) | 7.0.13 | MIT |
| [Microsoft.EntityFrameworkCore.Relational](https://www.nuget.org/packages/Microsoft.EntityFrameworkCore.Relational/7.0.13) | 7.0.13 | MIT |
| [Microsoft.EntityFrameworkCore.Tools](https://www.nuget.org/packages/Microsoft.EntityFrameworkCore.Tools/7.0.13) | 7.0.13 | MIT |
| [Microsoft.Extensions.DependencyInjection](https://www.nuget.org/packages/Microsoft.Extensions.DependencyInjection/8.0.0-rc.2.23479.6) | 8.0.0-rc.2.23479.6 | MIT |
| [Microsoft.Extensions.Logging](https://www.nuget.org/packages/Microsoft.Extensions.Logging/8.0.0-rc.2.23479.6) | 8.0.0-rc.2.23479.6 | MIT |
| [Microsoft.VisualStudio.Web.CodeGeneration.Design](https://www.nuget.org/packages/Microsoft.VisualStudio.Web.CodeGeneration.Design/7.0.11) | 7.0.11 | MIT |
| [MySql.Data](https://www.nuget.org/packages/MySql.Data/8.1.0) | 8.1.0 | GPL-2.0-only |
| [MySql.EntityFrameworkCore](https://www.nuget.org/packages/MySql.EntityFrameworkCore/7.0.5) | 7.0.5 | GPL-2.0-only |
| [NetTopologySuite](https://www.nuget.org/packages/NetTopologySuite/2.5.0) | 2.5.0 | BSD-3-Clause |
| [Newtonsoft.Json](https://www.nuget.org/packages/Newtonsoft.Json/13.0.3) | 13.0.3 | MIT |
| [Pomelo.EntityFrameworkCore.MySql](https://www.nuget.org/packages/Pomelo.EntityFrameworkCore.MySql/7.0.0) | 7.0.0 | MIT |
| [Pomelo.EntityFrameworkCore.MySql.Design](https://www.nuget.org/packages/Pomelo.EntityFrameworkCore.MySql.Design/1.1.2) | 1.1.2 | MIT |
| [Pomelo.EntityFrameworkCore.MySql.NetTopologySuite](https://www.nuget.org/packages/Pomelo.EntityFrameworkCore.MySql.NetTopologySuite/7.0.0) | 7.0.0 | MIT |
| [Quartz](https://www.nuget.org/packages/Quartz/3.7.0) | 3.7.0 | Apache-2.0 |
| [Quartz.Extensions.DependencyInjection](https://www.nuget.org/packages/Quartz.Extensions.DependencyInjection/3.7.0) | 3.7.0 | Apache-2.0 |
| [Quartz.Extensions.Hosting](https://www.nuget.org/packages/Quartz.Extensions.Hosting/3.7.0) | 3.7.0 | Apache-2.0 |
| [Quartz.Plugins.TimeZoneConverter](https://www.nuget.org/packages/Quartz.Plugins.TimeZoneConverter/3.7.0) | 3.7.0 | Apache-2.0 |
| [Quartz.Serialization.Json](https://www.nuget.org/packages/Quartz.Serialization.Json/3.7.0) | 3.7.0 | Apache-2.0 |
| [SGP.NET](https://www.nuget.org/packages/SGP.NET/1.3.2) | 1.3.2 | MIT |
| [Serilog](https://www.nuget.org/packages/Serilog/2.12.0) | 2.12.0 | Apache-2.0 |
| [Serilog.AspNetCore](https://www.nuget.org/packages/Serilog.AspNetCore/7.0.0) | 7.0.0 | Apache-2.0 |
| [Serilog.Extensions.Hosting](https://www.nuget.org/packages/Serilog.Extensions.Hosting/7.0.0) | 7.0.0 | Apache-2.0 |
| [Serilog.Sinks.File](https://www.nuget.org/packages/Serilog.Sinks.File/5.0.1-dev-00968) | 5.0.1-dev-00968 | Apache-2.0 |
| [SignalRSwaggerGen](https://www.nuget.org/packages/SignalRSwaggerGen/4.4.0) | 4.4.0 | MIT |
| [Swashbuckle.AspNetCore](https://www.nuget.org/packages/Swashbuckle.AspNetCore/6.5.0) | 6.5.0 | MIT |
| [Swashbuckle.AspNetCore.SwaggerUI](https://www.nuget.org/packages/Swashbuckle.AspNetCore.SwaggerUI/6.5.0) | 6.5.0 | MIT |

В [манифесте BCrypt 1.0.0](https://api.nuget.org/v3-flatcontainer/bcrypt/1.0.0/bcrypt.nuspec) нет указания лицензии. Условия этого пакета нужно подтвердить до распространения, отдельно от BCrypt.Net-Next. Отдельно разберите применимость условий провайдеров Oracle MySQL и возможных исключений. Не переносите условия Pomelo на пакеты Oracle.

Это инвентаризация прямых зависимостей. Она не устанавливает права на все транзитивные пакеты, клиентские библиотеки, изображения, шрифты, конфигурации и материалы из истории Web. Успех компиляции и NuGet Audit не подтверждает безопасность запуска или право на распространение.
