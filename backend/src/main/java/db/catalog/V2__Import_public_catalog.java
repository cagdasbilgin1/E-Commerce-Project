package db.catalog;

import org.flywaydb.core.api.migration.BaseJavaMigration;
import org.flywaydb.core.api.migration.Context;

public class V2__Import_public_catalog extends BaseJavaMigration {
    @Override
    public void migrate(Context context) throws Exception {
        BundledCatalog.seedEmptyCatalog(context.getConnection());
    }
}
