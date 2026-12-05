package db.migration;

import db.catalog.BundledCatalog;
import org.flywaydb.core.api.migration.BaseJavaMigration;
import org.flywaydb.core.api.migration.Context;

public class V6__Seed_bundled_catalog extends BaseJavaMigration {
    @Override
    public void migrate(Context context) throws Exception {
        BundledCatalog.seedEmptyCatalog(context.getConnection());
    }
}
