import React from 'react';
import { StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, TextInput } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { useSafeArea } from 'react-native-safe-area-context';
import { useIsFocused, NavigationProp } from '@react-navigation/native';
import moment from 'moment';

import { TRedux } from '@reducers';
import { _alumni } from '@reducers/actions';
import { TAlumnus, TMajorTableEntry } from '@backend/alumni';
import { theme } from '@constants';
import { HeaderHeight, HORIZONTAL_PADDING } from '@services/utils';
import { shouldLoad } from '@services/kappaService';
import {
  TAlumniSearchMode,
  TCompanyResult,
  searchByCompany,
  searchByMajor,
  searchByPerson
} from '@services/alumniService';
import { Block, Header, Text, Icon, AlumniCard, AlumniContact, AlumniJob } from '@components';

const MODES: { mode: TAlumniSearchMode; label: string; placeholder: string }[] = [
  { mode: 'COMPANY', label: 'Company', placeholder: 'Search a company, e.g. Texas Instruments' },
  { mode: 'PERSON', label: 'Person', placeholder: 'Search by name' },
  { mode: 'MAJOR', label: 'Major', placeholder: 'Search a major, e.g. MechE or ECE' }
];

const AlumniContent: React.FC<{
  navigation: NavigationProp<any, 'Alumni'>;
}> = ({ navigation }) => {
  const isFocused = useIsFocused();

  const user = useSelector((state: TRedux) => state.auth.user);
  const loadHistory = useSelector((state: TRedux) => state.alumni.loadHistory);
  const alumniArray = useSelector((state: TRedux) => state.alumni.alumniArray);
  const majorTable = useSelector((state: TRedux) => state.alumni.majorTable);
  const lastSyncedAt = useSelector((state: TRedux) => state.alumni.lastSyncedAt);
  const isGettingAlumni = useSelector((state: TRedux) => state.alumni.isGettingAlumni);
  const getAlumniError = useSelector((state: TRedux) => state.alumni.getAlumniError);
  const getAlumniErrorMessage = useSelector((state: TRedux) => state.alumni.getAlumniErrorMessage);

  const dispatch = useDispatch();
  const dispatchGetAlumni = React.useCallback(() => dispatch(_alumni.getAlumni(user)), [dispatch, user]);

  const insets = useSafeArea();

  const [mode, setMode] = React.useState<TAlumniSearchMode>('COMPANY');
  const [searchText, setSearchText] = React.useState<string>('');

  const loadData = React.useCallback(
    (force: boolean) => {
      if (!isGettingAlumni && (force || (!getAlumniError && shouldLoad(loadHistory, 'alumni')))) dispatchGetAlumni();
    },
    [isGettingAlumni, getAlumniError, loadHistory, dispatchGetAlumni]
  );

  const onRefresh = React.useCallback(() => {
    loadData(true);
  }, [loadData]);

  React.useEffect(() => {
    if (isFocused && user.sessionToken) {
      loadData(false);
    }
  }, [isFocused, loadData, user.sessionToken]);

  const onChangeMode = React.useCallback((newMode: TAlumniSearchMode) => {
    setMode(newMode);
    setSearchText('');
  }, []);

  const query = searchText.trim();
  const placeholder = MODES.find((option) => option.mode === mode).placeholder;

  const companyResults = React.useMemo(() => (mode === 'COMPANY' ? searchByCompany(alumniArray, query) : []), [
    alumniArray,
    mode,
    query
  ]);

  const personResults = React.useMemo(() => (mode === 'PERSON' ? searchByPerson(alumniArray, query) : []), [
    alumniArray,
    mode,
    query
  ]);

  const majorResults = React.useMemo(() => (mode === 'MAJOR' ? searchByMajor(alumniArray, query) : []), [
    alumniArray,
    mode,
    query
  ]);

  const summary = React.useMemo(() => {
    if (mode === 'COMPANY') {
      return query === ''
        ? `${companyResults.length} companies, tap one to see who worked there`
        : `${companyResults.length} ${companyResults.length === 1 ? 'company' : 'companies'}`;
    }

    if (mode === 'PERSON') {
      return `${personResults.length} ${personResults.length === 1 ? 'alum' : 'alumni'}`;
    }

    return query === ''
      ? 'Search by short form, tap one below'
      : `${majorResults.length} ${majorResults.length === 1 ? 'alum' : 'alumni'}`;
  }, [companyResults.length, majorResults.length, mode, personResults.length, query]);

  const renderCompanyListItem = ({ item }: { item: TCompanyResult }) => (
    <TouchableOpacity activeOpacity={0.4} onPress={() => setSearchText(item.company)}>
      <Block style={styles.rowContainer}>
        <Text style={styles.rowTitle}>{item.company}</Text>
        <Text style={styles.rowCount}>
          {item.peopleCount} {item.peopleCount === 1 ? 'person' : 'people'}
        </Text>
      </Block>
    </TouchableOpacity>
  );

  const renderCompanyResult = ({ item }: { item: TCompanyResult }) => (
    <Block style={styles.companySection}>
      <Block style={styles.rowContainer}>
        <Text style={styles.rowTitle}>{item.company}</Text>
        <Text style={styles.rowCount}>
          {item.peopleCount} {item.peopleCount === 1 ? 'person' : 'people'}
        </Text>
      </Block>

      {item.matches.map(({ alum, job }, index) => (
        <Block key={`${alum.recordId}-${index}`} style={styles.companyMatch}>
          <Text style={styles.matchName}>{alum.name}</Text>
          <AlumniJob job={job} showCompany={false} />
          <AlumniContact alum={alum} />
        </Block>
      ))}
    </Block>
  );

  const renderMajorTableItem = ({ item }: { item: TMajorTableEntry }) => (
    <TouchableOpacity activeOpacity={0.4} onPress={() => setSearchText(item.code)}>
      <Block style={styles.rowContainer}>
        <Text style={styles.majorCode}>{item.code}</Text>
        <Text style={styles.majorName}>{item.name}</Text>
      </Block>
    </TouchableOpacity>
  );

  const renderAlum = ({ item }: { item: TAlumnus }) => <AlumniCard alum={item} compact={mode === 'MAJOR'} />;

  const emptyMessage = React.useMemo(() => {
    if (alumniArray.length === 0) {
      return getAlumniErrorMessage || 'No alumni have been loaded yet';
    }

    return 'No matches. Check the spelling, companies use their full name';
  }, [alumniArray.length, getAlumniErrorMessage]);

  const listEmpty = (
    <React.Fragment>
      <Text style={styles.pullToRefresh} onPress={onRefresh}>
        Click to Refresh
      </Text>
      <Text style={styles.errorMessage}>{emptyMessage}</Text>
    </React.Fragment>
  );

  const renderList = () => {
    if (mode === 'COMPANY') {
      return (
        <FlatList
          data={companyResults}
          keyExtractor={(item) => item.companyKey}
          renderItem={query === '' ? renderCompanyListItem : renderCompanyResult}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={listEmpty}
        />
      );
    }

    if (mode === 'MAJOR' && query === '') {
      return (
        <FlatList
          data={majorTable}
          keyExtractor={(item) => item.code}
          renderItem={renderMajorTableItem}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={listEmpty}
        />
      );
    }

    return (
      <FlatList
        data={mode === 'PERSON' ? personResults : majorResults}
        keyExtractor={(item) => item.recordId}
        renderItem={renderAlum}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={listEmpty}
      />
    );
  };

  return (
    <Block flex>
      <Header title="Alumni" subtitle={lastSyncedAt ? `Updated ${moment(lastSyncedAt).fromNow()}` : ''} />

      <Block
        style={[
          styles.wrapper,
          {
            top: insets.top + HeaderHeight
          }
        ]}
      >
        <Block style={styles.controlsRow}>
          <Block style={styles.modeRow}>
            {MODES.map((option) => (
              <TouchableOpacity key={option.mode} activeOpacity={0.6} onPress={() => onChangeMode(option.mode)}>
                <Block style={[styles.modePill, mode === option.mode && styles.modePillActive]}>
                  <Text style={[styles.modePillText, mode === option.mode && styles.modePillTextActive]}>
                    {option.label}
                  </Text>
                </Block>
              </TouchableOpacity>
            ))}
          </Block>

          <Block style={styles.refreshContainer}>
            {isGettingAlumni ? (
              <ActivityIndicator style={styles.refreshIcon} color={theme.COLORS.PRIMARY} />
            ) : (
              <TouchableOpacity onPress={onRefresh}>
                <Icon
                  style={styles.refreshIcon}
                  family="Feather"
                  name="refresh-cw"
                  size={17}
                  color={theme.COLORS.PRIMARY}
                />
              </TouchableOpacity>
            )}
          </Block>
        </Block>

        <Block style={styles.searchContainer}>
          <Icon family="Feather" name="search" size={16} color={theme.COLORS.GRAY} />
          <TextInput
            style={styles.searchInput}
            placeholder={placeholder}
            placeholderTextColor={theme.COLORS.PLACEHOLDER}
            autoCapitalize="none"
            autoCorrect={false}
            value={searchText}
            onChangeText={setSearchText}
          />
          {searchText !== '' && (
            <TouchableOpacity onPress={() => setSearchText('')}>
              <Icon family="Feather" name="x" size={16} color={theme.COLORS.GRAY} />
            </TouchableOpacity>
          )}
        </Block>

        {alumniArray.length > 0 && <Text style={styles.summary}>{summary}</Text>}

        <Block style={styles.content}>{renderList()}</Block>
      </Block>
    </Block>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0
  },
  controlsRow: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingVertical: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  modeRow: {
    flexDirection: 'row'
  },
  modePill: {
    marginRight: 8,
    paddingHorizontal: 12,
    height: 26,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.COLORS.SUPER_LIGHT_BLUE_GRAY,
    borderColor: theme.COLORS.LIGHT_BORDER,
    borderWidth: 1
  },
  modePillActive: {
    backgroundColor: theme.COLORS.PRIMARY,
    borderColor: theme.COLORS.PRIMARY
  },
  modePillText: {
    fontFamily: 'OpenSans-SemiBold',
    fontSize: 12,
    color: theme.COLORS.DARK_GRAY
  },
  modePillTextActive: {
    color: theme.COLORS.WHITE
  },
  refreshContainer: {},
  refreshIcon: {
    margin: 8,
    width: 17
  },
  searchContainer: {
    marginHorizontal: HORIZONTAL_PADDING,
    paddingHorizontal: 12,
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    backgroundColor: theme.COLORS.SUPER_LIGHT_BLUE_GRAY,
    borderColor: theme.COLORS.LIGHT_BORDER,
    borderWidth: 1
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    height: 38,
    fontFamily: 'OpenSans',
    fontSize: 14,
    color: theme.COLORS.BLACK
  },
  summary: {
    marginHorizontal: HORIZONTAL_PADDING,
    marginTop: 8,
    marginBottom: 4,
    fontFamily: 'OpenSans',
    fontSize: 12,
    color: theme.COLORS.GRAY
  },
  content: {
    flex: 1
  },
  pullToRefresh: {
    marginTop: '40%',
    textAlign: 'center',
    fontFamily: 'OpenSans-SemiBold',
    color: theme.COLORS.PRIMARY
  },
  errorMessage: {
    marginTop: 8,
    marginHorizontal: HORIZONTAL_PADDING,
    textAlign: 'center',
    fontFamily: 'OpenSans'
  },
  rowContainer: {
    marginHorizontal: HORIZONTAL_PADDING,
    minHeight: 48,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomColor: theme.COLORS.LIGHT_BORDER,
    borderBottomWidth: 1
  },
  rowTitle: {
    flex: 1,
    marginRight: 8,
    fontFamily: 'OpenSans-Bold',
    fontSize: 16,
    color: theme.COLORS.BLACK
  },
  rowCount: {
    fontFamily: 'OpenSans-Bold',
    fontSize: 13,
    color: theme.COLORS.GRAY,
    textTransform: 'uppercase'
  },
  companySection: {
    marginBottom: 8
  },
  companyMatch: {
    marginHorizontal: HORIZONTAL_PADDING,
    paddingLeft: 16,
    paddingVertical: 10,
    borderBottomColor: theme.COLORS.LIGHT_BORDER,
    borderBottomWidth: 1
  },
  matchName: {
    fontFamily: 'OpenSans-Bold',
    fontSize: 15,
    color: theme.COLORS.BLACK
  },
  majorCode: {
    width: 80,
    fontFamily: 'OpenSans-Bold',
    fontSize: 15,
    color: theme.COLORS.PRIMARY
  },
  majorName: {
    flex: 1,
    fontFamily: 'OpenSans',
    fontSize: 14,
    color: theme.COLORS.DARK_GRAY
  }
});

export default AlumniContent;
